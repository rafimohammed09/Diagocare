import type { AppointmentStatus, PaymentStatus } from '../types';

export const MEDIA = {
  heroLab: '/src/assets/images/hero_diagnostic_lab_1798292780671.jpg',
  aboutTeam: '/src/assets/images/about_clinical_team_1798292780433.jpg',
  bloodTesting: '/src/assets/images/blood_testing_service_1798292780716.jpg',
  homeCollection: '/src/assets/images/home_sample_collection_1798292782472.jpg',
  molecularLab: '/src/assets/images/molecular_diagnostics_1798292781115.jpg',
} as const;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function appointmentStatusTone(status: AppointmentStatus): string {
  switch (status) {
    case 'Completed':
      return 'text-[#117864] font-semibold';
    case 'Confirmed':
      return 'text-[#16A085] font-semibold';
    case 'Pending':
      return 'text-amber-700 font-semibold';
    case 'Cancelled':
      return 'text-rose-700 font-medium';
    default:
      return 'text-[#516475] font-medium';
  }
}

export function paymentStatusTone(status: PaymentStatus): string {
  switch (status) {
    case 'Paid':
      return 'text-[#117864] font-semibold';
    case 'Pending':
      return 'text-amber-700 font-semibold';
    case 'Refunded':
      return 'text-[#516475] font-medium';
    default:
      return 'text-[#516475] font-medium';
  }
}

export function formatDateReadable(isoDate: string): string {
  if (!isoDate) return '—';
  const datePart = isoDate.slice(0, 10);
  const d = new Date(`${datePart}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export type Route =
  | { name: 'home' }
  | { name: 'about' }
  | { name: 'tests'; category?: string }
  | { name: 'test-detail'; testId: number }
  | { name: 'contact' }
  | { name: 'login' }
  | { name: 'register' }
  | { name: 'forgot-password' }
  | { name: 'admin-login' }
  | { name: 'patient-dashboard' }
  | { name: 'patient-book'; testId?: number }
  | { name: 'patient-appointments' }
  | { name: 'patient-payments'; appointmentId?: number }
  | { name: 'patient-reports'; reportId?: number }
  | { name: 'patient-profile' }
  | { name: 'admin-dashboard' }
  | { name: 'admin-patients' }
  | { name: 'admin-tests' }
  | { name: 'admin-appointments' }
  | { name: 'admin-payments' }
  | { name: 'admin-reports' };
