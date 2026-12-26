import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CalendarCheck,
  CalendarPlus,
  CreditCard,
  Download,
  Eye,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../lib/api';
import {
  appointmentStatusTone,
  formatCurrency,
  formatDateReadable,
  paymentStatusTone,
  type Route,
} from '../lib/media';
import type {
  Appointment,
  CollectionType,
  DiagnosticReport,
  DiagnosticTest,
  Patient,
  PatientDashboardStats,
  Payment,
} from '../types';
import { BrandLogo, EmptyState, Field, Modal, inputCls, primaryBtnCls, secondaryBtnCls } from './ui';

interface PatientPortalProps {
  route: Route;
  patient: Patient;
  tests: DiagnosticTest[];
  onNavigate: (r: Route) => void;
  onUpdatePatient: (p: Patient) => void;
  onLogout: () => void;
}

export function PatientPortal({
  route,
  patient,
  tests,
  onNavigate,
  onUpdatePatient,
  onLogout,
}: PatientPortalProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: { label: string; route: Route; icon: typeof LayoutDashboard; active: boolean }[] = [
    { label: 'Dashboard', route: { name: 'patient-dashboard' }, icon: LayoutDashboard, active: route.name === 'patient-dashboard' },
    { label: 'Book Appointment', route: { name: 'patient-book' }, icon: CalendarPlus, active: route.name === 'patient-book' },
    { label: 'My Appointments', route: { name: 'patient-appointments' }, icon: CalendarCheck, active: route.name === 'patient-appointments' },
    { label: 'Payments', route: { name: 'patient-payments' }, icon: CreditCard, active: route.name === 'patient-payments' },
    { label: 'My Reports', route: { name: 'patient-reports' }, icon: FileText, active: route.name === 'patient-reports' },
    { label: 'Profile', route: { name: 'patient-profile' }, icon: User, active: route.name === 'patient-profile' },
  ];

  const go = (r: Route) => {
    setSidebarOpen(false);
    onNavigate(r);
  };

  return (
    <div className="flex min-h-screen bg-[#F4FAF7] text-[#263746]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#DCEBE4] bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-[#DCEBE4] px-6">
          <button type="button" onClick={() => go({ name: 'home' })} className="cursor-pointer">
            <BrandLogo />
          </button>
        </div>
        <div className="border-b border-[#EDF5F1] px-6 py-4">
          <p className="text-xs text-[#516475]">Patient Account</p>
          <p className="mt-0.5 truncate font-display text-sm font-semibold text-[#263746]">{patient.fullName}</p>
          <p className="mt-0.5 font-mono text-xs text-[#117864]">{patient.patientCode}</p>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item.route)}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  item.active
                    ? 'bg-[#D5F5E3]/70 text-[#0E6251]'
                    : 'text-[#516475] hover:bg-[#F4FAF7] hover:text-[#263746]'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-[#DCEBE4] p-3">
          <button
            type="button"
            onClick={() => go({ name: 'home' })}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-[#516475] hover:bg-[#F4FAF7] hover:text-[#263746] cursor-pointer"
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Public Site</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#263746]/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#DCEBE4] px-5">
              <BrandLogo />
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-1 text-[#516475]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => go(item.route)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                      item.active ? 'bg-[#D5F5E3]/70 text-[#0E6251]' : 'text-[#516475]'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-[#DCEBE4] p-3">
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#DCEBE4] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[#263746] hover:bg-[#F4FAF7] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate text-sm text-[#516475]">
              <span>Patient Portal</span>
              <span className="mx-2 text-[#CBDAD3]">/</span>
              <span className="font-semibold text-[#263746]">
                {navItems.find((n) => n.active)?.label || 'Overview'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => go({ name: 'patient-book' })}
            className={`${primaryBtnCls} py-2 px-4 text-xs sm:text-sm`}
          >
            Book Test
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {route.name === 'patient-dashboard' && (
            <PatientDashboardView patient={patient} onNavigate={go} />
          )}
          {route.name === 'patient-book' && (
            <BookAppointmentView tests={tests} initialTestId={route.testId} onNavigate={go} />
          )}
          {route.name === 'patient-appointments' && (
            <MyAppointmentsView onNavigate={go} />
          )}
          {route.name === 'patient-payments' && (
            <PaymentsView initialAppointmentId={route.appointmentId} onNavigate={go} />
          )}
          {route.name === 'patient-reports' && (
            <MyReportsView onNavigate={go} />
          )}
          {route.name === 'patient-profile' && (
            <PatientProfileView patient={patient} onUpdate={onUpdatePatient} />
          )}
        </main>
      </div>
    </div>
  );
}

function PatientDashboardView({
  patient,
  onNavigate,
}: {
  patient: Patient;
  onNavigate: (r: Route) => void;
}) {
  const [stats, setStats] = useState<PatientDashboardStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<PatientDashboardStats>('/api/patient/dashboard')
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard.'));
  }, []);

  if (error) {
    return <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>;
  }

  return (
    <div className="space-y-8 animate-enter">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">
            Welcome back, {patient.fullName.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-[#516475]">
            Patient ID <span className="font-mono text-[#263746]">{patient.patientCode}</span>
            <span className="mx-2">·</span>
            Manage upcoming tests, pending payments, and downloadable PDF reports.
          </p>
        </div>
        <button type="button" onClick={() => onNavigate({ name: 'tests' })} className={secondaryBtnCls}>
          Browse Tests
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: 'Total Appointments', value: stats?.totalAppointments ?? '—' },
          { label: 'Upcoming Tests', value: stats?.upcomingAppointments ?? '—' },
          { label: 'Completed Tests', value: stats?.completedTests ?? '—' },
          { label: 'Pending Payments', value: stats?.pendingPayments ?? '—' },
          { label: 'Available Reports', value: stats?.availableReports ?? '—' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[#DCEBE4] bg-white p-5">
            <p className="text-xs text-[#516475]">{kpi.label}</p>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#263746]">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Bookings Table */}
      <section className="rounded-xl border border-[#DCEBE4] bg-white">
        <div className="flex items-center justify-between border-b border-[#DCEBE4] px-6 py-4">
          <h2 className="font-display text-base font-semibold text-[#263746]">Recent Booking History</h2>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'patient-appointments' })}
            className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
          >
            View all appointments
          </button>
        </div>

        {!stats ? (
          <div className="p-6 text-sm text-[#516475]">Loading recent bookings...</div>
        ) : stats.recentAppointments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No appointments booked yet"
              description="Explore our diagnostic catalog and reserve your first lab visit or home sample collection slot."
              actionLabel="Book Your First Test"
              onAction={() => onNavigate({ name: 'patient-book' })}
            />
          </div>
        ) : (
          <div className="overflow-x-auto table-scroll">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#EDF5F1] text-xs font-semibold text-[#516475]">
                  <th className="px-6 py-3">Booking ID</th>
                  <th className="px-4 py-3">Diagnostic Test</th>
                  <th className="px-4 py-3">Date & Slot</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF5F1]">
                {stats.recentAppointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-[#F4FAF7]/60">
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#263746]">{appt.bookingId}</td>
                    <td className="px-4 py-3.5 font-medium text-[#263746]">{appt.testName}</td>
                    <td className="px-4 py-3.5 text-xs text-[#516475]">
                      <span className="tabular-nums">{formatDateReadable(appt.appointmentDate)}</span>
                      <span className="mx-1.5">·</span>
                      <span>{appt.timeSlot}</span>
                    </td>
                    <td className={`px-4 py-3.5 text-xs ${appointmentStatusTone(appt.status)}`}>{appt.status}</td>
                    <td className={`px-4 py-3.5 text-xs ${paymentStatusTone(appt.paymentStatus)}`}>{appt.paymentStatus}</td>
                    <td className="px-6 py-3.5 text-right">
                      {appt.paymentStatus === 'Pending' && appt.status !== 'Cancelled' ? (
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'patient-payments', appointmentId: appt.id })}
                          className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
                        >
                          Pay Now
                        </button>
                      ) : appt.reportId ? (
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'patient-reports', reportId: appt.reportId! })}
                          className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
                        >
                          View Report
                        </button>
                      ) : (
                        <span className="text-xs text-[#7F91A0]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function BookAppointmentView({
  tests,
  initialTestId,
  onNavigate,
}: {
  tests: DiagnosticTest[];
  initialTestId?: number;
  onNavigate: (r: Route) => void;
}) {
  const defaultDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  };

  const [selectedTestIds, setSelectedTestIds] = useState<number[]>(
    initialTestId ? [initialTestId] : tests[0] ? [tests[0].id] : []
  );
  const [testSearch, setTestSearch] = useState('');
  const [date, setDate] = useState(defaultDate());
  const [slots, setSlots] = useState<{ slot: string; available: boolean }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [collectionType, setCollectionType] = useState<CollectionType>('Lab Visit');
  const [notes, setNotes] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<Appointment | null>(null);

  const selectedTests = tests.filter((t) => selectedTestIds.includes(t.id));
  const totalFee = selectedTests.reduce((sum, t) => sum + t.price, 0);
  const filteredTests = tests.filter((t) => {
    const q = testSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.code.toLowerCase().includes(q)
    );
  });

  const toggleTest = (id: number) => {
    setSelectedTestIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (!date) return;
    setLoadingSlots(true);
    setSelectedSlot('');
    apiRequest<{ slots: { slot: string; available: boolean }[] }>(`/api/slots?date=${encodeURIComponent(date)}`)
      .then((res) => {
        setSlots(res.slots);
        const firstOpen = res.slots.find((s) => s.available);
        if (firstOpen) setSelectedSlot(firstOpen.slot);
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [date]);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (selectedTestIds.length === 0) {
      setError('Please select at least one diagnostic test.');
      return;
    }
    if (!selectedSlot) {
      setError('Please select an available time slot.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{ appointment: Appointment }>('/api/appointments', {
        method: 'POST',
        body: JSON.stringify({
          testIds: selectedTestIds,
          appointmentDate: date,
          timeSlot: selectedSlot,
          collectionType,
          notes,
        }),
      });
      setCreated(res.appointment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    const createdList = created.selectedTests && created.selectedTests.length > 0 ? created.selectedTests : null;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#DCEBE4] bg-white p-8 animate-enter">
        <p className="text-xs font-semibold text-[#16A085]">Booking Confirmed</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-[#263746]">
          Appointment Scheduled
        </h1>
        <p className="mt-2 text-sm text-[#516475]">
          Your appointment slot is reserved. Complete payment online or choose pay at lab to confirm preparation.
        </p>
        <dl className="mt-6 space-y-3 rounded-xl bg-[#F4FAF7] p-5 text-sm border border-[#DCEBE4]">
          <div className="flex justify-between gap-2">
            <dt className="text-[#516475]">Booking ID</dt>
            <dd className="font-mono font-semibold text-[#117864]">{created.bookingId}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#516475]">Tests Selected</dt>
            <dd className="font-semibold tabular-nums text-[#263746]">
              {createdList ? createdList.length : 1}
            </dd>
          </div>
          <div className="space-y-1.5 border-t border-[#DCEBE4] pt-2.5">
            {createdList ? (
              createdList.map((st) => (
                <div key={st.id} className="flex justify-between gap-2 text-xs">
                  <span className="text-[#263746]">{st.name}</span>
                  <span className="font-medium tabular-nums text-[#516475]">{formatCurrency(st.price)}</span>
                </div>
              ))
            ) : (
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-[#263746]">{created.testName}</span>
                <span className="font-medium tabular-nums text-[#516475]">{formatCurrency(created.testPrice || 0)}</span>
              </div>
            )}
          </div>
          <div className="flex justify-between gap-2 border-t border-[#DCEBE4] pt-2.5">
            <dt className="text-[#516475]">Date & Time</dt>
            <dd className="tabular-nums text-[#263746]">
              {formatDateReadable(created.appointmentDate)} · {created.timeSlot}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#516475]">Collection Type</dt>
            <dd className="text-[#263746]">{created.collectionType}</dd>
          </div>
          <div className="flex justify-between gap-2 border-t border-[#DCEBE4] pt-3">
            <dt className="font-semibold text-[#263746]">Total Amount Due</dt>
            <dd className="font-display text-lg font-bold tabular-nums text-[#263746]">
              {formatCurrency(created.testPrice || 0)}
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'patient-payments', appointmentId: created.id })}
            className={primaryBtnCls}
          >
            Proceed to Payment
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'patient-appointments' })}
            className={secondaryBtnCls}
          >
            View My Appointments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Book Diagnostic Appointment</h1>
        <p className="mt-1 text-sm text-[#516475]">
          Select one or more diagnostic tests and choose an open time slot.
        </p>
      </div>

      <form onSubmit={handleBook} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-xl border border-[#DCEBE4] bg-white p-6 lg:col-span-8">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {/* Multi-Test Selector */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-sm font-medium text-[#263746]">Select Diagnostic Tests</span>
                <span className="ml-2 text-xs font-semibold tabular-nums text-[#117864]">
                  {selectedTestIds.length} {selectedTestIds.length === 1 ? 'test' : 'tests'} selected
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedTestIds(tests.slice(0, 10).map((t) => t.id))}
                  className="font-semibold text-[#117864] hover:underline cursor-pointer"
                >
                  Select All
                </button>
                {selectedTestIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTestIds([])}
                    className="font-medium text-[#516475] hover:text-rose-700 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7F91A0]" />
              <input
                type="search"
                value={testSearch}
                onChange={(e) => setTestSearch(e.target.value)}
                placeholder="Filter tests by name, category, or code..."
                className={`${inputCls} pl-9 py-2 text-xs`}
                aria-label="Filter diagnostic tests"
              />
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-[#EDF5F1] rounded-lg border border-[#DCEBE4] table-scroll">
              {filteredTests.length === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-[#516475]">No tests match your search.</p>
              ) : (
                filteredTests.map((t) => {
                  const checked = selectedTestIds.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-3 transition-colors ${
                        checked ? 'bg-[#F4FAF7]' : 'bg-white hover:bg-[#F4FAF7]/50'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTest(t.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#16A085] cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[#263746]">{t.name}</div>
                          <div className="text-xs text-[#516475]">
                            {t.category} · {t.reportTime}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-display text-sm font-bold tabular-nums text-[#263746]">
                        {formatCurrency(t.price)}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Preferred Date">
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Sample Collection Method">
              <div className="grid grid-cols-2 gap-2">
                {(['Lab Visit', 'Home Collection'] as CollectionType[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setCollectionType(mode)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      collectionType === mode
                        ? 'border-[#16A085] bg-[#D5F5E3]/60 text-[#0E6251]'
                        : 'border-[#CBDAD3] bg-white text-[#516475] hover:bg-[#F4FAF7]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-[#263746]">Available Time Slots</span>
            {loadingSlots ? (
              <p className="text-sm text-[#516475]">Checking open slots...</p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {slots.map((s) => (
                  <button
                    key={s.slot}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setSelectedSlot(s.slot)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-medium tabular-nums transition-colors ${
                      !s.available
                        ? 'cursor-not-allowed border-[#EDF5F1] bg-[#F8FAFC] text-[#9AA9B5] line-through'
                        : selectedSlot === s.slot
                        ? 'border-[#16A085] bg-[#16A085] text-white cursor-pointer'
                        : 'border-[#CBDAD3] bg-white text-[#263746] hover:border-[#16A085] cursor-pointer'
                    }`}
                  >
                    {s.slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Field label="Additional Notes (Optional)">
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputCls}
              placeholder="Fasting status, medications, or home pickup landmark"
            />
          </Field>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-[#DCEBE4] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#263746]">Booking Summary</h2>
              <span className="text-xs font-semibold tabular-nums text-[#117864]">
                {selectedTests.length} {selectedTests.length === 1 ? 'test' : 'tests'}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {selectedTests.length === 0 ? (
                <p className="rounded-lg bg-[#F4FAF7] px-3.5 py-4 text-xs text-[#516475]">
                  Select one or more diagnostic tests from the list to calculate your total fee.
                </p>
              ) : (
                <ul className="max-h-48 space-y-2 overflow-y-auto border-t border-[#EDF5F1] pt-3 table-scroll">
                  {selectedTests.map((t) => (
                    <li key={t.id} className="flex items-start justify-between gap-2 text-xs">
                      <span className="text-[#263746] leading-snug">{t.name}</span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span className="font-semibold tabular-nums text-[#263746]">{formatCurrency(t.price)}</span>
                        <button
                          type="button"
                          onClick={() => toggleTest(t.id)}
                          aria-label={`Remove ${t.name}`}
                          className="text-[#7F91A0] hover:text-rose-700 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <dl className="space-y-2 border-t border-[#EDF5F1] pt-4 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#516475]">Number of Tests</dt>
                  <dd className="font-semibold tabular-nums text-[#263746]">{selectedTests.length}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#516475]">Date</dt>
                  <dd className="font-medium tabular-nums text-[#263746]">{formatDateReadable(date)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#516475]">Time Slot</dt>
                  <dd className="font-medium tabular-nums text-[#263746]">{selectedSlot || 'Not selected'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#516475]">Collection</dt>
                  <dd className="font-medium text-[#263746]">{collectionType}</dd>
                </div>
              </dl>

              <div className="flex items-baseline justify-between border-t border-[#DCEBE4] pt-4">
                <span className="text-sm font-semibold text-[#263746]">Total Fee</span>
                <span className="font-display text-2xl font-bold tabular-nums text-[#117864]">
                  {formatCurrency(totalFee)}
                </span>
              </div>
              <button
                type="submit"
                disabled={submitting || selectedTests.length === 0}
                className={`${primaryBtnCls} w-full`}
              >
                {submitting
                  ? 'Confirming Slot...'
                  : `Confirm ${selectedTests.length || ''} ${selectedTests.length === 1 ? 'Test' : 'Tests'}`.trim()}
              </button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

function MyAppointmentsView({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiRequest<{ appointments: Appointment[] }>('/api/appointments')
      .then((res) => setAppointments(res.appointments))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load appointments.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (id: number) => {
    setError('');
    try {
      await apiRequest(`/api/appointments/${id}/cancel`, { method: 'POST' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel appointment.');
    }
  };

  const shown = filter === 'All' ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">My Appointments</h1>
          <p className="mt-1 text-sm text-[#516475]">Track appointment statuses, settle pending dues, or access reports.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                filter === st
                  ? 'bg-[#16A085] text-white'
                  : 'border border-[#DCEBE4] bg-white text-[#516475] hover:text-[#263746]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}

      {loading ? (
        <div className="rounded-xl border border-[#DCEBE4] bg-white p-8 text-sm text-[#516475]">Loading appointments...</div>
      ) : shown.length === 0 ? (
        <EmptyState
          title="No appointments found"
          description="Book a diagnostic laboratory test to view your upcoming and completed schedules here."
          actionLabel="Book Appointment"
          onAction={() => onNavigate({ name: 'patient-book' })}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
          <div className="overflow-x-auto table-scroll">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCEBE4] bg-[#F4FAF7]/60 text-xs font-semibold text-[#516475]">
                  <th className="px-6 py-3">Booking ID</th>
                  <th className="px-4 py-3">Test</th>
                  <th className="px-4 py-3">Date & Slot</th>
                  <th className="px-4 py-3">Collection</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF5F1]">
                {shown.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F4FAF7]/50">
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#263746]">{a.bookingId}</td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-medium text-[#263746]">{a.testName}</div>
                      {a.selectedTests && a.selectedTests.length > 1 && (
                        <div className="text-[#516475]">{a.selectedTests.length} tests selected</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#516475]">
                      <div className="tabular-nums text-[#263746]">{formatDateReadable(a.appointmentDate)}</div>
                      <div>{a.timeSlot}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#516475]">{a.collectionType}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold tabular-nums text-[#263746]">
                      {formatCurrency(a.testPrice || 0)}
                    </td>
                    <td className={`px-4 py-3.5 text-xs ${appointmentStatusTone(a.status)}`}>{a.status}</td>
                    <td className={`px-4 py-3.5 text-xs ${paymentStatusTone(a.paymentStatus)}`}>{a.paymentStatus}</td>
                    <td className="px-6 py-3.5 text-right space-x-3 whitespace-nowrap">
                      {a.paymentStatus === 'Pending' && a.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'patient-payments', appointmentId: a.id })}
                          className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
                        >
                          Pay
                        </button>
                      )}
                      {a.reportId && (
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'patient-reports', reportId: a.reportId! })}
                          className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
                        >
                          Report
                        </button>
                      )}
                      {(a.status === 'Pending' || a.status === 'Confirmed') && (
                        <button
                          type="button"
                          onClick={() => handleCancel(a.id)}
                          className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentsView({
  initialAppointmentId,
  onNavigate,
}: {
  initialAppointmentId?: number;
  onNavigate: (r: Route) => void;
}) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedApptId, setSelectedApptId] = useState<number | ''>(initialAppointmentId || '');
  const [method, setMethod] = useState<'UPI (Demo)' | 'Card Simulation' | 'Net Banking (Demo)' | 'Pay at Lab'>('UPI (Demo)');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [paying, setPaying] = useState(false);

  const load = useCallback(() => {
    Promise.all([
      apiRequest<{ appointments: Appointment[] }>('/api/appointments'),
      apiRequest<{ payments: Payment[] }>('/api/payments'),
    ])
      .then(([aRes, pRes]) => {
        setAppointments(aRes.appointments);
        setPayments(pRes.payments);
        const unpaid = aRes.appointments.filter((a) => a.paymentStatus === 'Pending' && a.status !== 'Cancelled');
        if (!initialAppointmentId && unpaid.length > 0) {
          setSelectedApptId(unpaid[0].id);
        }
      })
      .catch(() => {});
  }, [initialAppointmentId]);

  useEffect(() => {
    load();
  }, [load]);

  const unpaidAppointments = appointments.filter((a) => a.paymentStatus === 'Pending' && a.status !== 'Cancelled');
  const selectedAppt = unpaidAppointments.find((a) => a.id === Number(selectedApptId));

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedAppt) return;
    setNotice(null);
    setPaying(true);
    try {
      const res = await apiRequest<{ payment: Payment }>('/api/payments', {
        method: 'POST',
        body: JSON.stringify({ appointmentId: selectedAppt.id, method }),
      });
      setNotice({
        type: 'ok',
        text: `Payment recorded with reference ${res.payment.reference} (${res.payment.status}).`,
      });
      setSelectedApptId('');
      load();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Payment failed.' });
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Payments & Receipts</h1>
        <p className="mt-1 text-sm text-[#516475]">
          Demonstration checkout simulator. No card numbers, PINs, or CVV details are collected or stored.
        </p>
      </div>

      {notice && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            notice.type === 'ok'
              ? 'bg-[#D5F5E3] font-medium text-[#0E6251]'
              : 'border border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {notice.text}
        </div>
      )}

      {unpaidAppointments.length > 0 && (
        <form onSubmit={handlePay} className="grid grid-cols-1 gap-6 rounded-xl border border-[#DCEBE4] bg-white p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-display text-base font-semibold text-[#263746]">Complete Pending Payment</h2>
            <Field label="Select Unpaid Booking">
              <select
                value={selectedApptId}
                onChange={(e) => setSelectedApptId(Number(e.target.value))}
                className={inputCls}
                required
              >
                <option value="">Choose an appointment...</option>
                {unpaidAppointments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.bookingId} — {a.testName} ({formatCurrency(a.testPrice || 0)})
                  </option>
                ))}
              </select>
            </Field>
            <div className="space-y-2">
              <span className="block text-sm font-medium text-[#263746]">Payment Method (Simulated)</span>
              <div className="grid grid-cols-2 gap-2.5">
                {(['UPI (Demo)', 'Card Simulation', 'Net Banking (Demo)', 'Pay at Lab'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      method === m
                        ? 'border-[#16A085] bg-[#D5F5E3]/60 text-[#0E6251]'
                        : 'border-[#CBDAD3] bg-white text-[#516475] hover:bg-[#F4FAF7]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-[#F4FAF7] p-5 border border-[#DCEBE4] lg:col-span-5">
            <div>
              <p className="text-xs font-semibold text-[#516475]">Payment Summary</p>
              {selectedAppt ? (
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#516475]">Booking ID</dt>
                    <dd className="font-mono text-xs font-semibold text-[#263746]">{selectedAppt.bookingId}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#516475]">Test</dt>
                    <dd className="text-right font-medium text-[#263746]">{selectedAppt.testName}</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[#DCEBE4] pt-3">
                    <dt className="font-semibold text-[#263746]">Total Amount</dt>
                    <dd className="font-display text-2xl font-bold tabular-nums text-[#117864]">
                      {formatCurrency(selectedAppt.testPrice || 0)}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-3 text-sm text-[#516475]">Select an appointment to review the fee.</p>
              )}
            </div>
            <button type="submit" disabled={!selectedAppt || paying} className={`${primaryBtnCls} mt-6 w-full`}>
              {paying ? 'Processing...' : method === 'Pay at Lab' ? 'Confirm Pay at Lab' : 'Simulate Secure Payment'}
            </button>
          </div>
        </form>
      )}

      {/* Payment History */}
      <section className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
        <div className="border-b border-[#DCEBE4] px-6 py-4">
          <h2 className="font-display text-base font-semibold text-[#263746]">Payment History</h2>
        </div>
        {payments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No payment transactions yet"
              description="Once you book a diagnostic test and record payment, your transaction references will appear here."
              actionLabel="Book a Test"
              onAction={() => onNavigate({ name: 'patient-book' })}
            />
          </div>
        ) : (
          <div className="overflow-x-auto table-scroll">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#EDF5F1] text-xs font-semibold text-[#516475]">
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Diagnostic Test</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF5F1]">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4FAF7]/50">
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#263746]">{p.reference}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#516475]">{p.bookingId}</td>
                    <td className="px-4 py-3.5 font-medium text-[#263746]">{p.testName}</td>
                    <td className="px-4 py-3.5 text-xs text-[#516475]">{p.method}</td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-[#516475]">{formatDateReadable(p.paidAt || p.createdAt)}</td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#263746]">{formatCurrency(p.amount)}</td>
                    <td className={`px-6 py-3.5 text-right text-xs ${paymentStatusTone(p.status)}`}>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function MyReportsView({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const [reports, setReports] = useState<DiagnosticReport[]>([]);
  const [selected, setSelected] = useState<DiagnosticReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ reports: DiagnosticReport[] }>('/api/reports')
      .then((res) => setReports(res.reports))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load reports.'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (report: DiagnosticReport) => {
    setError('');
    try {
      await downloadProtectedFile(`/api/reports/${report.id}/pdf`, `${report.reportCode}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download PDF report.');
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">My Diagnostic Reports</h1>
        <p className="mt-1 text-sm text-[#516475]">
          Verified reports are private to your account and available for instant PDF download.
        </p>
      </div>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}

      {loading ? (
        <div className="rounded-xl border border-[#DCEBE4] bg-white p-8 text-sm text-[#516475]">Loading diagnostic reports...</div>
      ) : reports.length === 0 ? (
        <EmptyState
          title="No reports published yet"
          description="Once our pathologists finalize your test results, your downloadable PDF reports will appear here."
          actionLabel="View My Appointments"
          onAction={() => onNavigate({ name: 'patient-appointments' })}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {reports.map((r) => (
            <article key={r.id} className="flex flex-col justify-between rounded-xl border border-[#DCEBE4] bg-white p-6">
              <div>
                <p className="text-xs text-[#516475]">
                  <span className="font-mono font-semibold text-[#117864]">{r.reportCode}</span>
                  <span className="mx-1.5">·</span>
                  <span className="tabular-nums">{formatDateReadable(r.reportDate)}</span>
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold text-[#263746]">{r.testName}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#516475]">{r.summaryResult}</p>
                <p className="mt-3 text-xs text-[#7F91A0]">Signed by {r.pathologistName}</p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#EDF5F1] pt-4">
                <button
                  type="button"
                  onClick={() => setSelected(r)}
                  className={`${secondaryBtnCls} py-2 px-3.5 text-xs`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(r)}
                  className={`${primaryBtnCls} py-2 px-3.5 text-xs`}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        title={selected ? `${selected.testName} · ${selected.reportCode}` : 'Report Details'}
        onClose={() => setSelected(null)}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-4 rounded-xl bg-[#F4FAF7] p-4 text-xs sm:grid-cols-4 border border-[#DCEBE4]">
              <div>
                <dt className="text-[#516475]">Patient</dt>
                <dd className="mt-0.5 font-semibold text-[#263746]">{selected.patientName}</dd>
              </div>
              <div>
                <dt className="text-[#516475]">Booking ID</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#263746]">{selected.bookingId}</dd>
              </div>
              <div>
                <dt className="text-[#516475]">Report Date</dt>
                <dd className="mt-0.5 tabular-nums font-semibold text-[#263746]">{formatDateReadable(selected.reportDate)}</dd>
              </div>
              <div>
                <dt className="text-[#516475]">Pathologist</dt>
                <dd className="mt-0.5 font-semibold text-[#263746]">{selected.pathologistName}</dd>
              </div>
            </dl>

            <div className="overflow-x-auto rounded-lg border border-[#DCEBE4]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4FAF7] text-[#516475]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Parameter</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Value</th>
                    <th className="px-4 py-2.5 font-semibold">Unit</th>
                    <th className="px-4 py-2.5 font-semibold">Reference</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF5F1]">
                  {selected.parameters.map((p, i) => (
                    <tr key={`${p.name}-${i}`}>
                      <td className="px-4 py-2.5 font-medium text-[#263746]">{p.name}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[#263746]">{p.value}</td>
                      <td className="px-4 py-2.5 text-[#516475]">{p.unit}</td>
                      <td className="px-4 py-2.5 tabular-nums text-[#516475]">{p.referenceRange}</td>
                      <td className={`px-4 py-2.5 text-right font-semibold ${p.flag === 'Normal' ? 'text-[#117864]' : 'text-amber-700'}`}>
                        {p.flag}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#263746]">Clinical Summary</h4>
              <p className="mt-1 text-sm text-[#516475]">{selected.summaryResult}</p>
            </div>
            {selected.notes && (
              <div>
                <h4 className="text-xs font-semibold text-[#263746]">Pathologist Notes</h4>
                <p className="mt-1 text-sm text-[#516475]">{selected.notes}</p>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#DCEBE4] pt-4">
              {selected.attachmentName && (
                <button
                  type="button"
                  onClick={() => downloadProtectedFile(`/api/reports/${selected.id}/attachment`, selected.attachmentName!)}
                  className={secondaryBtnCls}
                >
                  Download Attachment
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDownload(selected)}
                className={primaryBtnCls}
              >
                <Download className="h-4 w-4" />
                Download PDF Report
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function PatientProfileView({
  patient,
  onUpdate,
}: {
  patient: Patient;
  onUpdate: (p: Patient) => void;
}) {
  const [form, setForm] = useState({
    fullName: patient.fullName,
    phone: patient.phone,
    dob: patient.dob,
    gender: patient.gender,
    address: patient.address,
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    try {
      const res = await apiRequest<{ user: Patient }>('/api/patient/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      onUpdate(res.user);
      setProfileMsg({ type: 'ok', text: 'Profile information updated.' });
    } catch (err) {
      setProfileMsg({ type: 'err', text: err instanceof Error ? err.message : 'Unable to update profile.' });
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: 'err', text: 'New password and confirmation do not match.' });
      return;
    }
    try {
      const res = await apiRequest<{ message: string }>('/api/patient/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwMsg({ type: 'ok', text: res.message });
    } catch (err) {
      setPwMsg({ type: 'err', text: err instanceof Error ? err.message : 'Unable to change password.' });
    }
  };

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Patient Profile</h1>
        <p className="mt-1 text-sm text-[#516475]">
          Patient ID <span className="font-mono font-semibold text-[#117864]">{patient.patientCode}</span>
          <span className="mx-2">·</span>
          {patient.email}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={saveProfile} className="space-y-4 rounded-xl border border-[#DCEBE4] bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-base font-semibold text-[#263746]">Personal Information</h2>
          {profileMsg && (
            <div className={`rounded-lg px-4 py-2.5 text-sm ${profileMsg.type === 'ok' ? 'bg-[#D5F5E3] text-[#0E6251]' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
              {profileMsg.text}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full Name">
              <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Phone Number">
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Date of Birth">
              <input required type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Gender">
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as 'Male' | 'Female' | 'Other' })}
                className={inputCls}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </Field>
          </div>
          <Field label="Residential Address">
            <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
          </Field>
          <button type="submit" className={primaryBtnCls}>Save Changes</button>
        </form>

        <form onSubmit={changePassword} className="space-y-4 rounded-xl border border-[#DCEBE4] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-[#263746]">Change Password</h2>
          {pwMsg && (
            <div className={`rounded-lg px-4 py-2.5 text-sm ${pwMsg.type === 'ok' ? 'bg-[#D5F5E3] text-[#0E6251]' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
              {pwMsg.text}
            </div>
          )}
          <Field label="Current Password">
            <input
              required
              type="password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="New Password">
            <input
              required
              type="password"
              minLength={6}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Confirm New Password">
            <input
              required
              type="password"
              minLength={6}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className={inputCls}
            />
          </Field>
          <button type="submit" className={secondaryBtnCls}>Update Password</button>
        </form>
      </div>
    </div>
  );
}
