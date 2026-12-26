export type Role = 'patient' | 'admin';

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded';
export type CollectionType = 'Lab Visit' | 'Home Collection';

export interface Patient {
  id: number;
  patientCode: string; // e.g. PT-1001
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  roleTitle: string;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  role: Role;
  user: Patient | AdminUser;
}

export interface DiagnosticTest {
  id: number;
  code: string;
  name: string;
  category: string;
  description: string;
  price: number;
  preparation: string;
  reportTime: string;
  sampleType: string;
  parameters: string[];
  popular: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: number;
  bookingId: string; // e.g. BK-202601
  patientId: number;
  patientName?: string;
  patientCode?: string;
  patientEmail?: string;
  testId: number;
  testIds?: number[];
  selectedTests?: { id: number; name: string; category: string; price: number }[];
  testName?: string;
  testCategory?: string;
  testPrice?: number;
  appointmentDate: string; // YYYY-MM-DD
  timeSlot: string; // e.g. 09:00 AM - 09:30 AM
  collectionType: CollectionType;
  notes: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  paymentId?: number | null;
  reportId?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: number;
  reference: string; // e.g. PAY-8F3K2L1M
  appointmentId: number;
  bookingId?: string;
  patientId: number;
  patientName?: string;
  testName?: string;
  amount: number;
  method: 'UPI (Demo)' | 'Card Simulation' | 'Net Banking (Demo)' | 'Pay at Lab';
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
}

export interface ReportParameter {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: 'Normal' | 'Low' | 'High';
}

export interface DiagnosticReport {
  id: number;
  reportCode: string; // e.g. RPT-2026-001
  appointmentId: number;
  bookingId?: string;
  patientId: number;
  patientName?: string;
  patientCode?: string;
  patientDob?: string;
  patientGender?: string;
  testId: number;
  testName?: string;
  reportDate: string;
  summaryResult: string;
  parameters: ReportParameter[];
  pathologistName: string;
  notes: string;
  attachmentName?: string | null;
  createdAt: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface PatientDashboardStats {
  totalAppointments: number;
  upcomingAppointments: number;
  completedTests: number;
  pendingPayments: number;
  availableReports: number;
  recentAppointments: Appointment[];
}

export interface AdminDashboardStats {
  totalPatients: number;
  activePatients: number;
  totalTests: number;
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalRevenue: number;
  paidCount: number;
  pendingPaymentCount: number;
  totalReports: number;
  monthlyStats: { month: string; bookings: number; completed: number; revenue: number }[];
  categoryBreakdown: { category: string; count: number }[];
  statusBreakdown: { status: AppointmentStatus; count: number }[];
  recentAppointments: Appointment[];
}
