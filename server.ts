import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import {
  TIME_SLOTS,
  UPLOAD_DIR,
  enrichAppointment,
  enrichPayment,
  enrichReport,
  getDb,
  resolveAppointmentTests,
  sanitizeAdmin,
  sanitizePatient,
  saveDb,
} from './server/store.ts';
import { buildReportPdfBuffer } from './server/pdf.ts';
import type {
  AdminDashboardStats,
  AppointmentStatus,
  PatientDashboardStats,
  Role,
} from './src/types';

interface SessionRecord {
  userId: number;
  role: Role;
  createdAt: number;
}

const sessions = new Map<string, SessionRecord>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function issueSession(userId: number, role: Role): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId, role, createdAt: Date.now() });
  return token;
}

function getSessionFromReq(req: Request): SessionRecord | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const record = sessions.get(token);
  if (!record) return null;
  if (Date.now() - record.createdAt > SESSION_TTL_MS) {
    sessions.delete(token);
    return null;
  }
  return record;
}

function requireCsrfHeader(req: Request, res: Response, next: NextFunction) {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const requestedWith = req.headers['x-requested-with'];
    if (requestedWith !== 'DIAGOCARE-Web') {
      return res.status(403).json({ error: 'Missing or invalid security header.' });
    }
  }
  next();
}

function requireAuth(role?: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    const session = getSessionFromReq(req);
    if (!session) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    if (role && session.role !== role) {
      return res.status(403).json({ error: 'Access denied for your account role.' });
    }
    (req as Request & { session?: SessionRecord }).session = session;
    next();
  };
}

function getSession(req: Request): SessionRecord {
  return (req as Request & { session: SessionRecord }).session;
}

function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim());
}

function safeFileExtension(fileName: string): string | null {
  const ext = path.extname(fileName).toLowerCase();
  if (['.pdf', '.png', '.jpg', '.jpeg'].includes(ext)) return ext;
  return null;
}

function validateFileMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 4) return false;
  if (ext === '.pdf') return buffer.subarray(0, 4).toString('ascii') === '%PDF';
  if (ext === '.png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  return false;
}

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(7).max(25),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender: z.enum(['Male', 'Female', 'Other']),
  address: z.string().trim().min(5).max(240),
  password: z.string().min(6).max(120),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const adminClaimSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(120),
});

const testSchema = z.object({
  code: z.string().trim().min(2).max(24),
  name: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(800),
  price: z.number().positive().max(100000),
  preparation: z.string().trim().min(3).max(400),
  reportTime: z.string().trim().min(2).max(60),
  sampleType: z.string().trim().min(2).max(100),
  parameters: z.array(z.string().trim().min(1).max(80)).min(1),
  popular: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const bookingSchema = z
  .object({
    testId: z.number().int().positive().optional(),
    testIds: z.array(z.number().int().positive()).min(1).max(10).optional(),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    timeSlot: z.string().trim().min(3).max(40),
    collectionType: z.enum(['Lab Visit', 'Home Collection']),
    notes: z.string().trim().max(400).optional(),
  })
  .refine((data) => (data.testIds && data.testIds.length > 0) || Boolean(data.testId), {
    message: 'Please select at least one diagnostic test.',
  });

const paymentSchema = z.object({
  appointmentId: z.number().int().positive(),
  method: z.enum(['UPI (Demo)', 'Card Simulation', 'Net Banking (Demo)', 'Pay at Lab']),
});

const reportSchema = z.object({
  appointmentId: z.number().int().positive(),
  summaryResult: z.string().trim().min(5).max(1000),
  pathologistName: z.string().trim().min(3).max(120),
  notes: z.string().trim().max(1000).optional(),
  parameters: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(100),
        value: z.string().trim().min(1).max(40),
        unit: z.string().trim().max(30),
        referenceRange: z.string().trim().max(60),
        flag: z.enum(['Normal', 'Low', 'High']),
      })
    )
    .default([]),
  attachmentName: z.string().trim().max(120).optional().nullable(),
  attachmentDataUrl: z.string().max(4 * 1024 * 1024).optional().nullable(),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '5mb' }));

  // Ensure DB initializes immediately
  getDb();

  // Security headers for iframe-compatible preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Require custom header on state-changing API routes
  app.use('/api', requireCsrfHeader);

  // ---------- PUBLIC CATALOG & CONTACT ----------

  app.get('/api/tests', (req, res) => {
    const db = getDb();
    const includeInactive = req.query.all === 'true' && getSessionFromReq(req)?.role === 'admin';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

    let list = includeInactive ? db.tests : db.tests.filter((t) => t.isActive);
    if (category && category !== 'All') {
      list = list.filter((t) => t.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(search) ||
          t.description.toLowerCase().includes(search) ||
          t.category.toLowerCase().includes(search) ||
          t.code.toLowerCase().includes(search)
      );
    }
    res.json({ tests: list });
  });

  app.get('/api/tests/:id', (req, res) => {
    const id = Number(req.params.id);
    const db = getDb();
    const test = db.tests.find((t) => t.id === id);
    if (!test || (!test.isActive && getSessionFromReq(req)?.role !== 'admin')) {
      return res.status(404).json({ error: 'Diagnostic test not found.' });
    }
    res.json({ test });
  });

  app.get('/api/slots', (req, res) => {
    const date = typeof req.query.date === 'string' ? req.query.date : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Please provide a valid date (YYYY-MM-DD).' });
    }
    const db = getDb();
    const booked = new Set(
      db.appointments
        .filter((a) => a.appointmentDate === date && a.status !== 'Cancelled')
        .map((a) => a.timeSlot)
    );
    const slots = TIME_SLOTS.map((slot) => ({
      slot,
      available: !booked.has(slot),
    }));
    res.json({ date, slots });
  });

  app.post('/api/contact', (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(120),
      phone: z.string().trim().max(25).optional(),
      subject: z.string().trim().min(2).max(120),
      message: z.string().trim().min(10).max(1200),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please complete all required contact fields accurately.' });
    }
    const db = getDb();
    db.counters.contact += 1;
    const msg = {
      id: db.counters.contact,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || '',
      subject: parsed.data.subject,
      message: parsed.data.message,
      createdAt: new Date().toISOString(),
    };
    db.contacts.push(msg);
    saveDb();
    res.status(201).json({ message: 'Thank you for contacting DIAGOCARE. Our team will respond within 1 business day.', inquiryId: msg.id });
  });

  // ---------- AUTHENTICATION ----------

  app.get('/api/auth/me', (req, res) => {
    const session = getSessionFromReq(req);
    if (!session) return res.status(401).json({ error: 'Not signed in.' });
    const db = getDb();
    if (session.role === 'admin') {
      if (session.userId === 0 && isEnvAdminConfigured()) {
        return res.json({
          role: 'admin',
          user: {
            id: 0,
            fullName: 'DIAGOCARE Administrator',
            email: process.env.ADMIN_EMAIL!.trim(),
            roleTitle: 'Laboratory Administrator',
            createdAt: new Date().toISOString(),
          },
        });
      }
      const admin = db.admins.find((a) => a.id === session.userId);
      if (!admin) return res.status(401).json({ error: 'Session expired.' });
      return res.json({ role: 'admin', user: sanitizeAdmin(admin) });
    }
    const patient = db.patients.find((p) => p.id === session.userId);
    if (!patient || !patient.isActive) return res.status(401).json({ error: 'Account unavailable.' });
    return res.json({ role: 'patient', user: sanitizePatient(patient) });
  });

  app.post('/api/auth/register', async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration details.' });
    }
    const db = getDb();
    const emailNorm = parsed.data.email.toLowerCase();
    if (db.patients.some((p) => p.email.toLowerCase() === emailNorm)) {
      return res.status(409).json({ error: 'An account with this email address already exists.' });
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    db.counters.patient += 1;
    const id = db.counters.patient;
    const now = new Date().toISOString();
    const patient = {
      id,
      patientCode: `PT-${1000 + id}`,
      fullName: parsed.data.fullName,
      email: emailNorm,
      phone: parsed.data.phone,
      dob: parsed.data.dob,
      gender: parsed.data.gender,
      address: parsed.data.address,
      isActive: true,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    db.patients.push(patient);
    saveDb();
    const token = issueSession(patient.id, 'patient');
    res.status(201).json({ token, role: 'patient', user: sanitizePatient(patient) });
  });

  app.post('/api/auth/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid email and password.' });
    }
    const db = getDb();
    const emailNorm = parsed.data.email.toLowerCase();
    const patient = db.patients.find((p) => p.email.toLowerCase() === emailNorm);
    if (!patient) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }
    if (!patient.isActive) {
      return res.status(403).json({ error: 'This patient account has been deactivated. Contact laboratory support.' });
    }
    const valid = await bcrypt.compare(parsed.data.password, patient.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }
    const token = issueSession(patient.id, 'patient');
    res.json({ token, role: 'patient', user: sanitizePatient(patient) });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const schema = z.object({ email: z.string().trim().email() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email address.' });
    const db = getDb();
    const emailNorm = parsed.data.email.toLowerCase();
    const patient = db.patients.find((p) => p.email.toLowerCase() === emailNorm);
    if (!patient) {
      // Friendly explicit message for demo clarity
      return res.status(404).json({ error: 'No patient account found for that email address.' });
    }
    const token = crypto.randomBytes(4).toString('hex').toUpperCase();
    db.resetTokens = db.resetTokens.filter((t) => t.email !== emailNorm);
    db.resetTokens.push({ email: emailNorm, token, expiresAt: Date.now() + 15 * 60 * 1000 });
    saveDb();
    res.json({
      message: 'A password reset verification code has been generated for this demonstration.',
      demoResetCode: token,
    });
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    const schema = z.object({
      email: z.string().trim().email(),
      code: z.string().trim().min(4),
      newPassword: z.string().min(6).max(120),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter your email, verification code, and a new password (min 6 characters).' });
    }
    const db = getDb();
    const emailNorm = parsed.data.email.toLowerCase();
    const entry = db.resetTokens.find(
      (t) => t.email === emailNorm && t.token === parsed.data.code.toUpperCase() && t.expiresAt > Date.now()
    );
    if (!entry) {
      return res.status(400).json({ error: 'Invalid or expired verification code.' });
    }
    const patient = db.patients.find((p) => p.email.toLowerCase() === emailNorm);
    if (!patient) return res.status(404).json({ error: 'Account not found.' });
    patient.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    patient.updatedAt = new Date().toISOString();
    db.resetTokens = db.resetTokens.filter((t) => t.email !== emailNorm);
    saveDb();
    res.json({ message: 'Password updated successfully. You may now sign in.' });
  });

  app.get('/api/auth/admin-status', (_req, res) => {
    const db = getDb();
    const envConfigured = isEnvAdminConfigured();
    res.json({
      needsSetup: !envConfigured && db.admins.length === 0,
      envConfigured,
    });
  });

  app.post('/api/auth/admin-setup', async (req, res) => {
    const db = getDb();
    if (isEnvAdminConfigured() || db.admins.length > 0) {
      return res.status(403).json({ error: 'Administrator account is already configured.' });
    }
    const parsed = adminClaimSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid administrator details.' });
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    db.counters.admin += 1;
    const admin = {
      id: db.counters.admin,
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      roleTitle: 'Chief Laboratory Administrator',
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    db.admins.push(admin);
    saveDb();
    const token = issueSession(admin.id, 'admin');
    res.status(201).json({ token, role: 'admin', user: sanitizeAdmin(admin) });
  });

  app.post('/api/auth/admin-login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid admin email and password.' });
    }
    const emailNorm = parsed.data.email.toLowerCase();

    // Environment-configured admin takes precedence
    if (isEnvAdminConfigured()) {
      const envEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
      const envPassword = process.env.ADMIN_PASSWORD!.trim();
      if (emailNorm === envEmail && parsed.data.password === envPassword) {
        const token = issueSession(0, 'admin');
        return res.json({
          token,
          role: 'admin',
          user: {
            id: 0,
            fullName: 'DIAGOCARE Administrator',
            email: process.env.ADMIN_EMAIL!.trim(),
            roleTitle: 'Laboratory Administrator',
            createdAt: new Date().toISOString(),
          },
        });
      }
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const db = getDb();
    const admin = db.admins.find((a) => a.email.toLowerCase() === emailNorm);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }
    const valid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }
    const token = issueSession(admin.id, 'admin');
    res.json({ token, role: 'admin', user: sanitizeAdmin(admin) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      sessions.delete(auth.slice(7).trim());
    }
    res.json({ message: 'Signed out successfully.' });
  });

  // ---------- PATIENT ROUTES ----------

  app.get('/api/patient/dashboard', requireAuth('patient'), (req, res) => {
    const { userId } = getSession(req);
    const db = getDb();
    const myAppointments = db.appointments
      .filter((a) => a.patientId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const today = new Date().toISOString().slice(0, 10);

    const stats: PatientDashboardStats = {
      totalAppointments: myAppointments.length,
      upcomingAppointments: myAppointments.filter(
        (a) => (a.status === 'Pending' || a.status === 'Confirmed') && a.appointmentDate >= today
      ).length,
      completedTests: myAppointments.filter((a) => a.status === 'Completed').length,
      pendingPayments: myAppointments.filter((a) => a.paymentStatus === 'Pending' && a.status !== 'Cancelled').length,
      availableReports: db.reports.filter((r) => r.patientId === userId).length,
      recentAppointments: myAppointments.slice(0, 5).map((a) => enrichAppointment(db, a)),
    };
    res.json(stats);
  });

  app.put('/api/patient/profile', requireAuth('patient'), (req, res) => {
    const schema = z.object({
      fullName: z.string().trim().min(2).max(100),
      phone: z.string().trim().min(7).max(25),
      dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      gender: z.enum(['Male', 'Female', 'Other']),
      address: z.string().trim().min(5).max(240),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    const { userId } = getSession(req);
    const db = getDb();
    const patient = db.patients.find((p) => p.id === userId);
    if (!patient) return res.status(404).json({ error: 'Patient not found.' });
    patient.fullName = parsed.data.fullName;
    patient.phone = parsed.data.phone;
    patient.dob = parsed.data.dob;
    patient.gender = parsed.data.gender;
    patient.address = parsed.data.address;
    patient.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ user: sanitizePatient(patient) });
  });

  app.put('/api/patient/password', requireAuth('patient'), async (req, res) => {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(6).max(120),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Provide current password and a new password (min 6 characters).' });
    const { userId } = getSession(req);
    const db = getDb();
    const patient = db.patients.find((p) => p.id === userId);
    if (!patient) return res.status(404).json({ error: 'Patient not found.' });
    const ok = await bcrypt.compare(parsed.data.currentPassword, patient.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Current password is incorrect.' });
    patient.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    patient.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ message: 'Password updated successfully.' });
  });

  app.get('/api/appointments', requireAuth(), (req, res) => {
    const session = getSession(req);
    const db = getDb();
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const date = typeof req.query.date === 'string' ? req.query.date : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    let list = session.role === 'admin'
      ? db.appointments
      : db.appointments.filter((a) => a.patientId === session.userId);

    if (status && status !== 'All') {
      list = list.filter((a) => a.status === status);
    }
    if (date) {
      list = list.filter((a) => a.appointmentDate === date);
    }
    let enriched = list
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((a) => enrichAppointment(db, a));

    if (search) {
      enriched = enriched.filter(
        (a) =>
          a.bookingId.toLowerCase().includes(search) ||
          (a.patientName || '').toLowerCase().includes(search) ||
          (a.testName || '').toLowerCase().includes(search)
      );
    }
    res.json({ appointments: enriched });
  });

  app.post('/api/appointments', requireAuth('patient'), (req, res) => {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking information.' });
    }
    const { userId } = getSession(req);
    const db = getDb();
    const rawIds = parsed.data.testIds && parsed.data.testIds.length > 0
      ? parsed.data.testIds
      : parsed.data.testId
      ? [parsed.data.testId]
      : [];
    const uniqueTestIds = Array.from(new Set(rawIds));
    const selectedTests = uniqueTestIds
      .map((tid) => db.tests.find((t) => t.id === tid && t.isActive))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
    if (selectedTests.length !== uniqueTestIds.length || selectedTests.length === 0) {
      return res.status(404).json({ error: 'One or more selected diagnostic tests are unavailable.' });
    }

    const today = new Date().toISOString().slice(0, 10);
    if (parsed.data.appointmentDate < today) {
      return res.status(400).json({ error: 'Please choose today or a future date for your appointment.' });
    }
    if (!TIME_SLOTS.includes(parsed.data.timeSlot)) {
      return res.status(400).json({ error: 'Selected time slot is invalid.' });
    }
    const conflict = db.appointments.some(
      (a) =>
        a.appointmentDate === parsed.data.appointmentDate &&
        a.timeSlot === parsed.data.timeSlot &&
        a.status !== 'Cancelled'
    );
    if (conflict) {
      return res.status(409).json({ error: 'This time slot has already been booked. Please select another slot.' });
    }

    db.counters.appointment += 1;
    const id = db.counters.appointment;
    const now = new Date().toISOString();
    const appointment = {
      id,
      bookingId: `BK-${202600 + id}`,
      patientId: userId,
      testId: selectedTests[0].id,
      testIds: selectedTests.map((t) => t.id),
      appointmentDate: parsed.data.appointmentDate,
      timeSlot: parsed.data.timeSlot,
      collectionType: parsed.data.collectionType,
      notes: parsed.data.notes || '',
      status: 'Pending' as AppointmentStatus,
      paymentStatus: 'Pending' as const,
      paymentId: null,
      reportId: null,
      createdAt: now,
      updatedAt: now,
    };
    db.appointments.push(appointment);
    saveDb();
    res.status(201).json({ appointment: enrichAppointment(db, appointment) });
  });

  app.post('/api/appointments/:id/cancel', requireAuth('patient'), (req, res) => {
    const id = Number(req.params.id);
    const { userId } = getSession(req);
    const db = getDb();
    const appt = db.appointments.find((a) => a.id === id);
    if (!appt || appt.patientId !== userId) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    if (appt.status === 'Completed') {
      return res.status(400).json({ error: 'Completed appointments cannot be cancelled.' });
    }
    appt.status = 'Cancelled';
    appt.updatedAt = new Date().toISOString();
    if (appt.paymentStatus === 'Paid' && appt.paymentId) {
      const payment = db.payments.find((p) => p.id === appt.paymentId);
      if (payment) payment.status = 'Refunded';
      appt.paymentStatus = 'Refunded';
    }
    saveDb();
    res.json({ appointment: enrichAppointment(db, appt) });
  });

  // ---------- PAYMENTS ----------

  app.get('/api/payments', requireAuth(), (req, res) => {
    const session = getSession(req);
    const db = getDb();
    const list = session.role === 'admin'
      ? db.payments
      : db.payments.filter((p) => p.patientId === session.userId);
    res.json({
      payments: list
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((p) => enrichPayment(db, p)),
    });
  });

  app.post('/api/payments', requireAuth('patient'), (req, res) => {
    const parsed = paymentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid payment request.' });
    const { userId } = getSession(req);
    const db = getDb();
    const appt = db.appointments.find((a) => a.id === parsed.data.appointmentId);
    if (!appt || appt.patientId !== userId) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    if (appt.status === 'Cancelled') {
      return res.status(400).json({ error: 'Cannot pay for a cancelled appointment.' });
    }
    if (appt.paymentStatus === 'Paid') {
      return res.status(409).json({ error: 'This appointment has already been paid.' });
    }
    const selectedTests = resolveAppointmentTests(db, appt);
    const amount = selectedTests.reduce((sum, t) => sum + t.price, 0);

    db.counters.payment += 1;
    const now = new Date().toISOString();
    const isPayAtLab = parsed.data.method === 'Pay at Lab';
    const payment = {
      id: db.counters.payment,
      reference: `PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      appointmentId: appt.id,
      patientId: userId,
      amount,
      method: parsed.data.method,
      status: (isPayAtLab ? 'Pending' : 'Paid') as 'Pending' | 'Paid',
      paidAt: isPayAtLab ? null : now,
      createdAt: now,
    };
    db.payments.push(payment);
    appt.paymentId = payment.id;
    appt.paymentStatus = payment.status;
    if (!isPayAtLab && appt.status === 'Pending') {
      appt.status = 'Confirmed';
    }
    appt.updatedAt = now;
    saveDb();
    res.status(201).json({
      payment: enrichPayment(db, payment),
      appointment: enrichAppointment(db, appt),
    });
  });

  // ---------- REPORTS & PDF DOWNLOAD ----------

  app.get('/api/reports', requireAuth(), (req, res) => {
    const session = getSession(req);
    const db = getDb();
    const list = session.role === 'admin'
      ? db.reports
      : db.reports.filter((r) => r.patientId === session.userId);
    res.json({
      reports: list
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => enrichReport(db, r)),
    });
  });

  app.get('/api/reports/:id', requireAuth(), (req, res) => {
    const id = Number(req.params.id);
    const session = getSession(req);
    const db = getDb();
    const report = db.reports.find((r) => r.id === id);
    if (!report) return res.status(404).json({ error: 'Report not found.' });
    if (session.role !== 'admin' && report.patientId !== session.userId) {
      return res.status(403).json({ error: 'You are not authorized to access this report.' });
    }
    res.json({ report: enrichReport(db, report) });
  });

  app.get('/api/reports/:id/pdf', requireAuth(), async (req, res) => {
    try {
      const id = Number(req.params.id);
      const session = getSession(req);
      const db = getDb();
      const report = db.reports.find((r) => r.id === id);
      if (!report) return res.status(404).json({ error: 'Report not found.' });
      if (session.role !== 'admin' && report.patientId !== session.userId) {
        return res.status(403).json({ error: 'You are not authorized to download this report.' });
      }
      const enriched = enrichReport(db, report);
      const pdfBuffer = await buildReportPdfBuffer(enriched);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${report.reportCode}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      console.error('PDF generation failed:', err);
      res.status(500).json({ error: 'Failed to generate diagnostic report PDF.' });
    }
  });

  app.get('/api/reports/:id/attachment', requireAuth(), (req, res) => {
    const id = Number(req.params.id);
    const session = getSession(req);
    const db = getDb();
    const report = db.reports.find((r) => r.id === id);
    if (!report || !report.attachmentPath) return res.status(404).json({ error: 'Attachment not found.' });
    if (session.role !== 'admin' && report.patientId !== session.userId) {
      return res.status(403).json({ error: 'Unauthorized.' });
    }
    const resolved = path.resolve(UPLOAD_DIR, report.attachmentPath);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      return res.status(404).json({ error: 'Attachment file unavailable.' });
    }
    res.download(resolved, report.attachmentName || 'report-attachment');
  });

  // ---------- ADMIN ROUTES ----------

  app.get('/api/admin/dashboard', requireAuth('admin'), (_req, res) => {
    const db = getDb();
    const months: { key: string; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      months.push({
        key: d.toISOString().slice(0, 7),
        label: d.toLocaleString('en-US', { month: 'short' }),
      });
    }

    const monthlyStats = months.map(({ key, label }) => {
      const appts = db.appointments.filter((a) => a.appointmentDate.startsWith(key));
      const rev = db.payments
        .filter((p) => p.status === 'Paid' && (p.paidAt || p.createdAt).startsWith(key))
        .reduce((sum, p) => sum + p.amount, 0);
      return {
        month: label,
        bookings: appts.length,
        completed: appts.filter((a) => a.status === 'Completed').length,
        revenue: rev,
      };
    });

    const catMap = new Map<string, number>();
    db.appointments.forEach((a) => {
      const selected = resolveAppointmentTests(db, a);
      selected.forEach((test) => {
        const cat = test.category || 'General';
        catMap.set(cat, (catMap.get(cat) || 0) + 1);
      });
    });

    const statuses: AppointmentStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
    const stats: AdminDashboardStats = {
      totalPatients: db.patients.length,
      activePatients: db.patients.filter((p) => p.isActive).length,
      totalTests: db.tests.filter((t) => t.isActive).length,
      totalAppointments: db.appointments.length,
      pendingAppointments: db.appointments.filter((a) => a.status === 'Pending').length,
      confirmedAppointments: db.appointments.filter((a) => a.status === 'Confirmed').length,
      completedAppointments: db.appointments.filter((a) => a.status === 'Completed').length,
      cancelledAppointments: db.appointments.filter((a) => a.status === 'Cancelled').length,
      totalRevenue: db.payments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0),
      paidCount: db.payments.filter((p) => p.status === 'Paid').length,
      pendingPaymentCount: db.appointments.filter((a) => a.paymentStatus === 'Pending' && a.status !== 'Cancelled').length,
      totalReports: db.reports.length,
      monthlyStats,
      categoryBreakdown: Array.from(catMap.entries()).map(([category, count]) => ({ category, count })),
      statusBreakdown: statuses.map((status) => ({
        status,
        count: db.appointments.filter((a) => a.status === status).length,
      })),
      recentAppointments: db.appointments
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6)
        .map((a) => enrichAppointment(db, a)),
    };
    res.json(stats);
  });

  app.get('/api/admin/patients', requireAuth('admin'), (req, res) => {
    const db = getDb();
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    let list = db.patients.map((p) => sanitizePatient(p));
    if (search) {
      list = list.filter(
        (p) =>
          p.fullName.toLowerCase().includes(search) ||
          p.email.toLowerCase().includes(search) ||
          p.patientCode.toLowerCase().includes(search) ||
          p.phone.toLowerCase().includes(search)
      );
    }
    res.json({ patients: list });
  });

  app.put('/api/admin/patients/:id', requireAuth('admin'), (req, res) => {
    const id = Number(req.params.id);
    const schema = z.object({
      fullName: z.string().trim().min(2).max(100),
      phone: z.string().trim().min(7).max(25),
      address: z.string().trim().min(5).max(240),
      isActive: z.boolean(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid patient update fields.' });
    const db = getDb();
    const patient = db.patients.find((p) => p.id === id);
    if (!patient) return res.status(404).json({ error: 'Patient not found.' });
    patient.fullName = parsed.data.fullName;
    patient.phone = parsed.data.phone;
    patient.address = parsed.data.address;
    patient.isActive = parsed.data.isActive;
    patient.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ patient: sanitizePatient(patient) });
  });

  app.post('/api/admin/tests', requireAuth('admin'), (req, res) => {
    const parsed = testSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid test details.' });
    const db = getDb();
    db.counters.test += 1;
    const now = new Date().toISOString();
    const test = {
      id: db.counters.test,
      code: parsed.data.code.toUpperCase(),
      name: parsed.data.name,
      category: parsed.data.category,
      description: parsed.data.description,
      price: parsed.data.price,
      preparation: parsed.data.preparation,
      reportTime: parsed.data.reportTime,
      sampleType: parsed.data.sampleType,
      parameters: parsed.data.parameters,
      popular: parsed.data.popular ?? false,
      isActive: parsed.data.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    };
    db.tests.push(test);
    saveDb();
    res.status(201).json({ test });
  });

  app.put('/api/admin/tests/:id', requireAuth('admin'), (req, res) => {
    const id = Number(req.params.id);
    const parsed = testSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid test details.' });
    const db = getDb();
    const test = db.tests.find((t) => t.id === id);
    if (!test) return res.status(404).json({ error: 'Diagnostic test not found.' });
    Object.assign(test, {
      ...parsed.data,
      code: parsed.data.code.toUpperCase(),
      updatedAt: new Date().toISOString(),
    });
    saveDb();
    res.json({ test });
  });

  app.delete('/api/admin/tests/:id', requireAuth('admin'), (req, res) => {
    const id = Number(req.params.id);
    const db = getDb();
    const test = db.tests.find((t) => t.id === id);
    if (!test) return res.status(404).json({ error: 'Diagnostic test not found.' });
    // Soft-delete to preserve historical appointment/report integrity
    test.isActive = false;
    test.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ message: 'Test deactivated from the public catalog.' });
  });

  app.patch('/api/admin/appointments/:id/status', requireAuth('admin'), (req, res) => {
    const id = Number(req.params.id);
    const schema = z.object({ status: z.enum(['Pending', 'Confirmed', 'Completed', 'Cancelled']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid status.' });
    const db = getDb();
    const appt = db.appointments.find((a) => a.id === id);
    if (!appt) return res.status(404).json({ error: 'Appointment not found.' });
    appt.status = parsed.data.status;
    appt.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ appointment: enrichAppointment(db, appt) });
  });

  app.patch('/api/admin/payments/:id/status', requireAuth('admin'), (req, res) => {
    const id = Number(req.params.id);
    const schema = z.object({ status: z.enum(['Pending', 'Paid', 'Refunded']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid payment status.' });
    const db = getDb();
    const pay = db.payments.find((p) => p.id === id);
    if (!pay) return res.status(404).json({ error: 'Payment record not found.' });
    pay.status = parsed.data.status;
    if (parsed.data.status === 'Paid' && !pay.paidAt) pay.paidAt = new Date().toISOString();
    const appt = db.appointments.find((a) => a.id === pay.appointmentId);
    if (appt) {
      appt.paymentStatus = parsed.data.status;
      appt.updatedAt = new Date().toISOString();
    }
    saveDb();
    res.json({ payment: enrichPayment(db, pay) });
  });

  app.post('/api/admin/reports', requireAuth('admin'), (req, res) => {
    const parsed = reportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid report details.' });
    }
    const db = getDb();
    const appt = db.appointments.find((a) => a.id === parsed.data.appointmentId);
    if (!appt) return res.status(404).json({ error: 'Appointment not found.' });

    let attachmentPath: string | null = null;
    let attachmentName: string | null = null;
    if (parsed.data.attachmentDataUrl && parsed.data.attachmentName) {
      const ext = safeFileExtension(parsed.data.attachmentName);
      if (!ext) {
        return res.status(400).json({ error: 'Only PDF, PNG, or JPG report attachments are allowed.' });
      }
      const match = parsed.data.attachmentDataUrl.match(/^data:[^;]+;base64,(.+)$/);
      if (!match) return res.status(400).json({ error: 'Invalid attachment encoding.' });
      const buffer = Buffer.from(match[1], 'base64');
      if (buffer.length > 3 * 1024 * 1024) {
        return res.status(400).json({ error: 'Attachment file size must not exceed 3 MB.' });
      }
      if (!validateFileMagicBytes(buffer, ext)) {
        return res.status(400).json({ error: 'File content does not match its declared extension.' });
      }
      const safeStoredName = `${crypto.randomUUID()}${ext}`;
      const targetPath = path.resolve(UPLOAD_DIR, safeStoredName);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        return res.status(400).json({ error: 'Invalid file destination.' });
      }
      fs.writeFileSync(targetPath, buffer);
      attachmentPath = safeStoredName;
      attachmentName = path.basename(parsed.data.attachmentName).replace(/[^a-zA-Z0-9._-]/g, '_');
    }

    db.counters.report += 1;
    const id = db.counters.report;
    const now = new Date().toISOString();
    const report = {
      id,
      reportCode: `RPT-2026-${String(id).padStart(3, '0')}`,
      appointmentId: appt.id,
      patientId: appt.patientId,
      testId: appt.testId,
      reportDate: now.slice(0, 10),
      summaryResult: parsed.data.summaryResult,
      parameters: parsed.data.parameters,
      pathologistName: parsed.data.pathologistName,
      notes: parsed.data.notes || '',
      attachmentName,
      attachmentPath,
      createdAt: now,
    };
    db.reports.push(report);
    appt.reportId = id;
    appt.status = 'Completed';
    appt.updatedAt = now;
    saveDb();
    res.status(201).json({ report: enrichReport(db, report) });
  });

  // ---------- VITE / STATIC SERVING ----------

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DIAGOCARE server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DIAGOCARE server:', err);
  process.exit(1);
});
