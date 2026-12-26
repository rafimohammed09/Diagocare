import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type {
  AdminUser,
  Appointment,
  ContactMessage,
  DiagnosticReport,
  DiagnosticTest,
  Patient,
  Payment,
} from '../src/types';

export interface StoredPatient extends Patient {
  passwordHash: string;
}

export interface StoredAdmin extends AdminUser {
  passwordHash: string;
}

export interface StoredReport extends DiagnosticReport {
  attachmentPath?: string | null;
}

export interface ResetToken {
  email: string;
  token: string;
  expiresAt: number;
}

export interface DatabaseSchema {
  counters: {
    patient: number;
    admin: number;
    test: number;
    appointment: number;
    payment: number;
    report: number;
    contact: number;
  };
  patients: StoredPatient[];
  admins: StoredAdmin[];
  tests: DiagnosticTest[];
  appointments: Appointment[];
  payments: Payment[];
  reports: StoredReport[];
  contacts: ContactMessage[];
  resetTokens: ResetToken[];
}

export const TIME_SLOTS = [
  '07:00 AM - 07:30 AM',
  '07:30 AM - 08:00 AM',
  '08:00 AM - 08:30 AM',
  '08:30 AM - 09:00 AM',
  '09:00 AM - 09:30 AM',
  '09:30 AM - 10:00 AM',
  '10:00 AM - 10:30 AM',
  '10:30 AM - 11:00 AM',
  '11:00 AM - 11:30 AM',
  '02:00 PM - 02:30 PM',
  '03:00 PM - 03:30 PM',
  '04:00 PM - 04:30 PM',
];

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'diagocare_db.json');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function monthOffsetDate(monthsAgo: number, day: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, maxDay));
  return d.toISOString().slice(0, 10);
}

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function randomLockedHash(): string {
  return bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10);
}

function buildSeedDatabase(): DatabaseSchema {
  const now = new Date().toISOString();
  const lockedHash = randomLockedHash();

  const tests: DiagnosticTest[] = [
    {
      id: 1,
      code: 'TST-CBC',
      name: 'Complete Blood Count (CBC)',
      category: 'Hematology',
      description: 'Comprehensive evaluation of red blood cells, white blood cells, hemoglobin, hematocrit, and platelets to screen overall health and detect anemia or infection.',
      price: 450,
      preparation: 'No fasting required. Drink plenty of water before your appointment.',
      reportTime: '6–8 hours',
      sampleType: 'EDTA Whole Blood',
      parameters: ['Hemoglobin', 'RBC Count', 'WBC Count', 'Platelet Count', 'Hematocrit (PCV)', 'MCV / MCH / MCHC'],
      popular: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      code: 'TST-GLU',
      name: 'Blood Sugar Test',
      category: 'Diabetes Care',
      description: 'Measures fasting plasma glucose alongside glycated hemoglobin (HbA1c) to screen for prediabetes, monitor diabetes, and assess 90-day glycemic control.',
      price: 300,
      preparation: '8–10 hours of overnight fasting is required. Plain water is permitted.',
      reportTime: 'Same day (6 hours)',
      sampleType: 'Fluoride Plasma & EDTA Blood',
      parameters: ['Fasting Blood Glucose', 'HbA1c', 'Estimated Average Glucose (eAG)'],
      popular: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3,
      code: 'TST-THY',
      name: 'Thyroid Profile',
      category: 'Endocrinology',
      description: 'Evaluates thyroid gland function by quantifying total T3, total T4, and Thyroid Stimulating Hormone (TSH) to identify hypothyroidism or hyperthyroidism.',
      price: 750,
      preparation: 'Preferable morning sample. Inform the lab if taking biotin or thyroid medication.',
      reportTime: '12 hours',
      sampleType: 'Serum',
      parameters: ['Total Triiodothyronine (T3)', 'Total Thyroxine (T4)', 'TSH (Ultrasensitive)'],
      popular: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 4,
      code: 'TST-LIP',
      name: 'Lipid Profile',
      category: 'Cardiac Health',
      description: 'Complete cardiovascular risk panel measuring cholesterol fractions and triglycerides to guide heart health, nutrition, and preventive therapy.',
      price: 650,
      preparation: '10–12 hours overnight fasting required. Avoid alcohol for 24 hours prior.',
      reportTime: '12 hours',
      sampleType: 'Serum',
      parameters: ['Total Cholesterol', 'HDL Cholesterol', 'LDL Cholesterol', 'VLDL Cholesterol', 'Triglycerides', 'TC/HDL Ratio'],
      popular: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 5,
      code: 'TST-LFT',
      name: 'Liver Function Test',
      category: 'Biochemistry',
      description: 'Assesses hepatic enzymes, bilirubin, and serum proteins to evaluate liver health, screen for inflammation, and monitor medications.',
      price: 700,
      preparation: '8 hours fasting recommended. Avoid heavy meals and alcohol 24 hours before testing.',
      reportTime: '12 hours',
      sampleType: 'Serum',
      parameters: ['Total & Direct Bilirubin', 'SGOT (AST)', 'SGPT (ALT)', 'Alkaline Phosphatase', 'Albumin & Globulin'],
      popular: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 6,
      code: 'TST-KFT',
      name: 'Kidney Function Test',
      category: 'Biochemistry',
      description: 'Evaluates renal filtration efficiency, waste clearance, and electrolyte balance through creatinine, blood urea nitrogen, uric acid, and eGFR.',
      price: 650,
      preparation: 'Stay well hydrated. Avoid excessive protein intake the evening before.',
      reportTime: '12 hours',
      sampleType: 'Serum',
      parameters: ['Blood Urea', 'Serum Creatinine', 'Uric Acid', 'eGFR', 'Sodium & Potassium', 'Calcium'],
      popular: false,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 7,
      code: 'TST-VTD',
      name: 'Vitamin D Test',
      category: 'Wellness',
      description: 'Measures 25-hydroxy Vitamin D levels in the blood to assess bone density support, immune function, fatigue, and nutritional deficiency.',
      price: 1200,
      preparation: 'No special fasting required. Stop high-dose supplements 24 hours before if advised.',
      reportTime: '24 hours',
      sampleType: 'Serum',
      parameters: ['25-Hydroxy Vitamin D (Total)'],
      popular: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 8,
      code: 'TST-URN',
      name: 'Urine Test',
      category: 'Pathology',
      description: 'Routine and microscopic urinalysis detecting urinary tract infections, kidney protein loss, glucose, ketones, and cellular sediment.',
      price: 250,
      preparation: 'Collect a mid-stream morning urine sample in a sterile container.',
      reportTime: '4–6 hours',
      sampleType: 'Mid-Stream Urine',
      parameters: ['Physical Appearance & pH', 'Specific Gravity', 'Protein & Glucose', 'Ketones', 'Pus Cells / RBCs'],
      popular: false,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 9,
      code: 'TST-CHP',
      name: 'Comprehensive Health Panel',
      category: 'Preventive Care',
      description: 'Annual preventive screening combining CBC, Blood Sugar, Lipid Profile, Liver Function, Kidney Function, and Thyroid TSH in a single draw.',
      price: 2499,
      preparation: '10–12 hours overnight fasting required. Plain water is allowed.',
      reportTime: '24 hours',
      sampleType: 'Whole Blood, Serum & Fluoride Plasma',
      parameters: ['CBC (6 parameters)', 'Fasting Glucose & HbA1c', 'Full Lipid Panel', 'LFT & KFT Core', 'Thyroid TSH'],
      popular: false,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 10,
      code: 'TST-B12',
      name: 'Vitamin B12 & Iron Studies',
      category: 'Wellness',
      description: 'Targeted fatigue and anemia panel evaluating serum Vitamin B12, ferritin, total iron, and TIBC for accurate nutritional diagnosis.',
      price: 950,
      preparation: '8 hours fasting recommended for accurate serum iron readings.',
      reportTime: '24 hours',
      sampleType: 'Serum',
      parameters: ['Vitamin B12', 'Serum Iron', 'Ferritin', 'TIBC', 'Transferrin Saturation'],
      popular: false,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const patients: StoredPatient[] = [
    {
      id: 1,
      patientCode: 'PT-1001',
      fullName: 'Ananya Sharma',
      email: 'ananya.sharma@diagocare-sample.org',
      phone: '+1 (555) 234-8910',
      dob: '1994-05-14',
      gender: 'Female',
      address: '412 Oakwood Avenue, Suite 3B, Brookside',
      isActive: true,
      passwordHash: lockedHash,
      createdAt: monthOffsetDate(5, 8) + 'T09:00:00.000Z',
      updatedAt: monthOffsetDate(5, 8) + 'T09:00:00.000Z',
    },
    {
      id: 2,
      patientCode: 'PT-1002',
      fullName: 'Rohan Patel',
      email: 'rohan.patel@diagocare-sample.org',
      phone: '+1 (555) 398-4421',
      dob: '1988-11-03',
      gender: 'Male',
      address: '89 Maple Ridge Road, Fairview',
      isActive: true,
      passwordHash: lockedHash,
      createdAt: monthOffsetDate(4, 15) + 'T10:30:00.000Z',
      updatedAt: monthOffsetDate(4, 15) + 'T10:30:00.000Z',
    },
    {
      id: 3,
      patientCode: 'PT-1003',
      fullName: 'Meera Nair',
      email: 'meera.nair@diagocare-sample.org',
      phone: '+1 (555) 602-7745',
      dob: '1997-02-21',
      gender: 'Female',
      address: '150 Cedar Park Lane, Northgate',
      isActive: true,
      passwordHash: lockedHash,
      createdAt: monthOffsetDate(2, 12) + 'T14:15:00.000Z',
      updatedAt: monthOffsetDate(2, 12) + 'T14:15:00.000Z',
    },
    {
      id: 4,
      patientCode: 'PT-1004',
      fullName: 'David Chen',
      email: 'david.chen@diagocare-sample.org',
      phone: '+1 (555) 819-3302',
      dob: '1981-08-30',
      gender: 'Male',
      address: '728 Harborview Drive, Midtown',
      isActive: true,
      passwordHash: lockedHash,
      createdAt: monthOffsetDate(1, 5) + 'T11:20:00.000Z',
      updatedAt: monthOffsetDate(1, 5) + 'T11:20:00.000Z',
    },
  ];

  const appointments: Appointment[] = [
    {
      id: 1,
      bookingId: 'BK-202601',
      patientId: 1,
      testId: 1,
      appointmentDate: monthOffsetDate(5, 11),
      timeSlot: '08:00 AM - 08:30 AM',
      collectionType: 'Lab Visit',
      notes: 'Annual routine checkup.',
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentId: 1,
      reportId: 1,
      createdAt: monthOffsetDate(5, 9) + 'T10:00:00.000Z',
      updatedAt: monthOffsetDate(5, 11) + 'T17:00:00.000Z',
    },
    {
      id: 2,
      bookingId: 'BK-202602',
      patientId: 2,
      testId: 4,
      appointmentDate: monthOffsetDate(4, 19),
      timeSlot: '07:30 AM - 08:00 AM',
      collectionType: 'Home Collection',
      notes: 'Fasted 12 hours.',
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentId: 2,
      reportId: 2,
      createdAt: monthOffsetDate(4, 16) + 'T11:00:00.000Z',
      updatedAt: monthOffsetDate(4, 19) + 'T19:00:00.000Z',
    },
    {
      id: 3,
      bookingId: 'BK-202603',
      patientId: 1,
      testId: 3,
      appointmentDate: monthOffsetDate(3, 14),
      timeSlot: '09:00 AM - 09:30 AM',
      collectionType: 'Lab Visit',
      notes: 'Follow-up thyroid check.',
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentId: 3,
      reportId: 3,
      createdAt: monthOffsetDate(3, 10) + 'T09:30:00.000Z',
      updatedAt: monthOffsetDate(3, 14) + 'T18:30:00.000Z',
    },
    {
      id: 4,
      bookingId: 'BK-202604',
      patientId: 3,
      testId: 7,
      appointmentDate: monthOffsetDate(2, 18),
      timeSlot: '09:30 AM - 10:00 AM',
      collectionType: 'Home Collection',
      notes: 'Experiencing mild fatigue.',
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentId: 4,
      reportId: null,
      createdAt: monthOffsetDate(2, 14) + 'T08:45:00.000Z',
      updatedAt: monthOffsetDate(2, 18) + 'T16:10:00.000Z',
    },
    {
      id: 5,
      bookingId: 'BK-202605',
      patientId: 2,
      testId: 9,
      appointmentDate: monthOffsetDate(1, 20),
      timeSlot: '07:00 AM - 07:30 AM',
      collectionType: 'Lab Visit',
      notes: 'Executive preventive panel.',
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentId: 5,
      reportId: null,
      createdAt: monthOffsetDate(1, 17) + 'T15:00:00.000Z',
      updatedAt: monthOffsetDate(1, 20) + 'T20:00:00.000Z',
    },
    {
      id: 6,
      bookingId: 'BK-202606',
      patientId: 4,
      testId: 2,
      appointmentDate: monthOffsetDate(1, 24),
      timeSlot: '08:00 AM - 08:30 AM',
      collectionType: 'Lab Visit',
      notes: 'Fasting sugar check.',
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentId: 6,
      reportId: null,
      createdAt: monthOffsetDate(1, 21) + 'T12:00:00.000Z',
      updatedAt: monthOffsetDate(1, 24) + 'T17:20:00.000Z',
    },
    {
      id: 7,
      bookingId: 'BK-202607',
      patientId: 3,
      testId: 5,
      appointmentDate: futureDate(2),
      timeSlot: '08:30 AM - 09:00 AM',
      collectionType: 'Lab Visit',
      notes: 'Pre-employment screening.',
      status: 'Confirmed',
      paymentStatus: 'Paid',
      paymentId: 7,
      reportId: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 8,
      bookingId: 'BK-202608',
      patientId: 4,
      testId: 6,
      appointmentDate: futureDate(4),
      timeSlot: '09:00 AM - 09:30 AM',
      collectionType: 'Home Collection',
      notes: 'Morning pickup preferred.',
      status: 'Pending',
      paymentStatus: 'Pending',
      paymentId: null,
      reportId: null,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const payments: Payment[] = [
    { id: 1, reference: 'PAY-9A41BC20', appointmentId: 1, patientId: 1, amount: 450, method: 'UPI (Demo)', status: 'Paid', paidAt: monthOffsetDate(5, 9) + 'T10:05:00.000Z', createdAt: monthOffsetDate(5, 9) + 'T10:05:00.000Z' },
    { id: 2, reference: 'PAY-7F22DE11', appointmentId: 2, patientId: 2, amount: 650, method: 'Card Simulation', status: 'Paid', paidAt: monthOffsetDate(4, 16) + 'T11:10:00.000Z', createdAt: monthOffsetDate(4, 16) + 'T11:10:00.000Z' },
    { id: 3, reference: 'PAY-3C88FA55', appointmentId: 3, patientId: 1, amount: 750, method: 'UPI (Demo)', status: 'Paid', paidAt: monthOffsetDate(3, 10) + 'T09:35:00.000Z', createdAt: monthOffsetDate(3, 10) + 'T09:35:00.000Z' },
    { id: 4, reference: 'PAY-6D15EC99', appointmentId: 4, patientId: 3, amount: 1200, method: 'Net Banking (Demo)', status: 'Paid', paidAt: monthOffsetDate(2, 14) + 'T08:50:00.000Z', createdAt: monthOffsetDate(2, 14) + 'T08:50:00.000Z' },
    { id: 5, reference: 'PAY-1B74AA03', appointmentId: 5, patientId: 2, amount: 2499, method: 'Card Simulation', status: 'Paid', paidAt: monthOffsetDate(1, 17) + 'T15:05:00.000Z', createdAt: monthOffsetDate(1, 17) + 'T15:05:00.000Z' },
    { id: 6, reference: 'PAY-5E90CB42', appointmentId: 6, patientId: 4, amount: 300, method: 'UPI (Demo)', status: 'Paid', paidAt: monthOffsetDate(1, 21) + 'T12:10:00.000Z', createdAt: monthOffsetDate(1, 21) + 'T12:10:00.000Z' },
    { id: 7, reference: 'PAY-4K19XZ81', appointmentId: 7, patientId: 3, amount: 700, method: 'Card Simulation', status: 'Paid', paidAt: now, createdAt: now },
  ];

  const reports: StoredReport[] = [
    {
      id: 1,
      reportCode: 'RPT-2026-001',
      appointmentId: 1,
      patientId: 1,
      testId: 1,
      reportDate: monthOffsetDate(5, 11),
      summaryResult: 'All hematology indices are within healthy reference limits.',
      parameters: [
        { name: 'Hemoglobin', value: '13.4', unit: 'g/dL', referenceRange: '12.0 - 15.5', flag: 'Normal' },
        { name: 'RBC Count', value: '4.62', unit: 'M/uL', referenceRange: '3.90 - 5.20', flag: 'Normal' },
        { name: 'WBC Count', value: '6.8', unit: 'K/uL', referenceRange: '4.0 - 11.0', flag: 'Normal' },
        { name: 'Platelet Count', value: '248', unit: 'K/uL', referenceRange: '150 - 410', flag: 'Normal' },
        { name: 'Hematocrit (PCV)', value: '40.1', unit: '%', referenceRange: '36.0 - 46.0', flag: 'Normal' },
      ],
      pathologistName: 'Dr. Kavita Rao, MD (Pathology)',
      notes: 'Correlate clinically if symptoms persist. Next annual CBC recommended in 12 months.',
      attachmentName: null,
      attachmentPath: null,
      createdAt: monthOffsetDate(5, 11) + 'T17:00:00.000Z',
    },
    {
      id: 2,
      reportCode: 'RPT-2026-002',
      appointmentId: 2,
      patientId: 2,
      testId: 4,
      reportDate: monthOffsetDate(4, 19),
      summaryResult: 'Borderline elevated LDL cholesterol; lifestyle and dietary review advised.',
      parameters: [
        { name: 'Total Cholesterol', value: '214', unit: 'mg/dL', referenceRange: '< 200', flag: 'High' },
        { name: 'HDL Cholesterol', value: '49', unit: 'mg/dL', referenceRange: '> 40', flag: 'Normal' },
        { name: 'LDL Cholesterol', value: '138', unit: 'mg/dL', referenceRange: '< 100', flag: 'High' },
        { name: 'Triglycerides', value: '135', unit: 'mg/dL', referenceRange: '< 150', flag: 'Normal' },
      ],
      pathologistName: 'Dr. Marcus Lin, MD (Clinical Biochemistry)',
      notes: 'Repeat fasting lipid profile after 12 weeks of dietary adjustments.',
      attachmentName: null,
      attachmentPath: null,
      createdAt: monthOffsetDate(4, 19) + 'T19:00:00.000Z',
    },
    {
      id: 3,
      reportCode: 'RPT-2026-003',
      appointmentId: 3,
      patientId: 1,
      testId: 3,
      reportDate: monthOffsetDate(3, 14),
      summaryResult: 'Euthyroid status confirmed; T3, T4, and TSH values are well balanced.',
      parameters: [
        { name: 'Total T3', value: '1.18', unit: 'ng/mL', referenceRange: '0.80 - 2.00', flag: 'Normal' },
        { name: 'Total T4', value: '7.9', unit: 'ug/dL', referenceRange: '5.1 - 14.1', flag: 'Normal' },
        { name: 'TSH (Ultrasensitive)', value: '2.15', unit: 'uIU/mL', referenceRange: '0.40 - 4.20', flag: 'Normal' },
      ],
      pathologistName: 'Dr. Kavita Rao, MD (Pathology)',
      notes: 'Normal thyroid function. No immediate intervention needed.',
      attachmentName: null,
      attachmentPath: null,
      createdAt: monthOffsetDate(3, 14) + 'T18:30:00.000Z',
    },
  ];

  return {
    counters: {
      patient: 4,
      admin: 0,
      test: 10,
      appointment: 8,
      payment: 7,
      report: 3,
      contact: 0,
    },
    patients,
    admins: [],
    tests,
    appointments,
    payments,
    reports,
    contacts: [],
    resetTokens: [],
  };
}

let dbCache: DatabaseSchema | null = null;

export function getDb(): DatabaseSchema {
  ensureDirectories();
  if (dbCache) return dbCache;
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      dbCache = JSON.parse(raw) as DatabaseSchema;
      return dbCache;
    } catch {
      // Fallback to fresh seed if corrupted
    }
  }
  dbCache = buildSeedDatabase();
  saveDb();
  return dbCache;
}

export function saveDb(): void {
  ensureDirectories();
  if (!dbCache) return;
  const tempPath = DB_FILE + '.tmp';
  fs.writeFileSync(tempPath, JSON.stringify(dbCache, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_FILE);
}

export function sanitizePatient(p: StoredPatient): Patient {
  const { passwordHash: _omit, ...safe } = p;
  return safe;
}

export function sanitizeAdmin(a: StoredAdmin): AdminUser {
  const { passwordHash: _omit, ...safe } = a;
  return safe;
}

export function sanitizeReport(r: StoredReport): DiagnosticReport {
  const { attachmentPath: _omit, ...safe } = r;
  return safe;
}

export function resolveAppointmentTests(db: DatabaseSchema, a: Appointment) {
  const ids = Array.isArray(a.testIds) && a.testIds.length > 0 ? a.testIds : [a.testId];
  return ids
    .map((id) => db.tests.find((t) => t.id === id))
    .filter((t): t is DiagnosticTest => Boolean(t));
}

export function formatAppointmentTestLabel(tests: DiagnosticTest[]): string {
  if (tests.length === 0) return 'Diagnostic Test';
  if (tests.length === 1) return tests[0].name;
  return `${tests[0].name} + ${tests.length - 1} more`;
}

export function enrichAppointment(db: DatabaseSchema, a: Appointment): Appointment {
  const p = db.patients.find((x) => x.id === a.patientId);
  const selected = resolveAppointmentTests(db, a);
  const totalPrice = selected.reduce((sum, t) => sum + t.price, 0);
  const primary = selected[0];
  return {
    ...a,
    testIds: selected.map((t) => t.id),
    selectedTests: selected.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      price: t.price,
    })),
    patientName: p?.fullName ?? 'Unknown Patient',
    patientCode: p?.patientCode ?? 'N/A',
    patientEmail: p?.email ?? '',
    testName: formatAppointmentTestLabel(selected),
    testCategory: primary?.category ?? 'General',
    testPrice: totalPrice,
  };
}

export function enrichPayment(db: DatabaseSchema, pay: Payment): Payment {
  const a = db.appointments.find((x) => x.id === pay.appointmentId);
  const p = db.patients.find((x) => x.id === pay.patientId);
  const selected = a ? resolveAppointmentTests(db, a) : [];
  return {
    ...pay,
    bookingId: a?.bookingId ?? 'N/A',
    patientName: p?.fullName ?? 'Unknown Patient',
    testName: formatAppointmentTestLabel(selected),
  };
}

export function enrichReport(db: DatabaseSchema, r: StoredReport): DiagnosticReport {
  const a = db.appointments.find((x) => x.id === r.appointmentId);
  const p = db.patients.find((x) => x.id === r.patientId);
  const t = db.tests.find((x) => x.id === r.testId);
  return {
    ...sanitizeReport(r),
    bookingId: a?.bookingId ?? 'N/A',
    patientName: p?.fullName ?? 'Unknown Patient',
    patientCode: p?.patientCode ?? 'N/A',
    patientDob: p?.dob ?? '',
    patientGender: p?.gender ?? '',
    testName: t?.name ?? 'Diagnostic Test',
  };
}
