import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CalendarCheck2,
  CreditCard,
  Download,
  FilePlus2,
  FlaskConical,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import Chart from 'chart.js/auto';
import { apiRequest, downloadProtectedFile } from '../lib/api';
import {
  appointmentStatusTone,
  formatCurrency,
  formatDateReadable,
  paymentStatusTone,
  type Route,
} from '../lib/media';
import type {
  AdminDashboardStats,
  AdminUser,
  Appointment,
  AppointmentStatus,
  DiagnosticReport,
  DiagnosticTest,
  Patient,
  Payment,
  PaymentStatus,
  ReportParameter,
} from '../types';
import { BrandLogo, EmptyState, Field, Modal, inputCls, primaryBtnCls, secondaryBtnCls } from './ui';

interface AdminPortalProps {
  route: Route;
  admin: AdminUser;
  onNavigate: (r: Route) => void;
  onTestsChanged: () => void;
  onLogout: () => void;
}

export function AdminPortal({ route, admin, onNavigate, onTestsChanged, onLogout }: AdminPortalProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: { label: string; route: Route; icon: typeof LayoutDashboard; active: boolean }[] = [
    { label: 'Dashboard', route: { name: 'admin-dashboard' }, icon: LayoutDashboard, active: route.name === 'admin-dashboard' },
    { label: 'Manage Patients', route: { name: 'admin-patients' }, icon: Users, active: route.name === 'admin-patients' },
    { label: 'Diagnostic Tests', route: { name: 'admin-tests' }, icon: FlaskConical, active: route.name === 'admin-tests' },
    { label: 'Appointments', route: { name: 'admin-appointments' }, icon: CalendarCheck2, active: route.name === 'admin-appointments' },
    { label: 'Payments', route: { name: 'admin-payments' }, icon: CreditCard, active: route.name === 'admin-payments' },
    { label: 'Upload Reports', route: { name: 'admin-reports' }, icon: FilePlus2, active: route.name === 'admin-reports' },
  ];

  const go = (r: Route) => {
    setSidebarOpen(false);
    onNavigate(r);
  };

  return (
    <div className="flex min-h-screen bg-[#F4FAF7] text-[#263746]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#DCEBE4] bg-[#263746] text-white lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-6">
          <button type="button" onClick={() => go({ name: 'home' })} className="cursor-pointer">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect width="24" height="24" rx="6" fill="#16A085" />
                <path d="M12 6.5V17.5M6.5 12H17.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <span className="font-display text-[17px] font-bold tracking-tight text-white">DIAGOCARE</span>
            </span>
          </button>
        </div>
        <div className="border-b border-white/10 px-6 py-4">
          <p className="text-xs text-[#D5F5E3]/80">Administrator Console</p>
          <p className="mt-0.5 truncate font-display text-sm font-semibold text-white">{admin.fullName}</p>
          <p className="mt-0.5 truncate text-xs text-white/60">{admin.email}</p>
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
                    ? 'bg-[#16A085] text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => go({ name: 'home' })}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Public Site</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-rose-300 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#263746]/50" onClick={() => setSidebarOpen(false)} />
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

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#DCEBE4] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[#263746] hover:bg-[#F4FAF7] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm text-[#516475]">
              <span>Admin</span>
              <span className="mx-2 text-[#CBDAD3]">/</span>
              <span className="font-semibold text-[#263746]">
                {navItems.find((n) => n.active)?.label || 'Dashboard'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => go({ name: 'admin-reports' })}
            className={`${primaryBtnCls} py-2 px-4 text-xs sm:text-sm`}
          >
            Upload Report
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {route.name === 'admin-dashboard' && <AdminDashboardView onNavigate={go} />}
          {route.name === 'admin-patients' && <ManagePatientsView />}
          {route.name === 'admin-tests' && <ManageTestsView onTestsChanged={onTestsChanged} />}
          {route.name === 'admin-appointments' && <ManageAppointmentsView />}
          {route.name === 'admin-payments' && <ManagePaymentsView />}
          {route.name === 'admin-reports' && <ManageReportsView />}
        </main>
      </div>
    </div>
  );
}

function AdminDashboardView({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [error, setError] = useState('');
  const barRef = useRef<HTMLCanvasElement | null>(null);
  const doughnutRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    apiRequest<AdminDashboardStats>('/api/admin/dashboard')
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load analytics.'));
  }, []);

  useEffect(() => {
    if (!stats || !barRef.current || !doughnutRef.current) return;

    const barChart = new Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: stats.monthlyStats.map((m) => m.month),
        datasets: [
          {
            label: 'Total Bookings',
            data: stats.monthlyStats.map((m) => m.bookings),
            backgroundColor: '#16A085',
            borderRadius: 6,
            barPercentage: 0.65,
          },
          {
            label: 'Completed',
            data: stats.monthlyStats.map((m) => m.completed),
            backgroundColor: '#263746',
            borderRadius: 6,
            barPercentage: 0.65,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8 } },
        },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: '#EDF5F1' } },
          x: { grid: { display: false } },
        },
      },
    });

    const doughChart = new Chart(doughnutRef.current, {
      type: 'doughnut',
      data: {
        labels: stats.statusBreakdown.map((s) => s.status),
        datasets: [
          {
            data: stats.statusBreakdown.map((s) => s.count),
            backgroundColor: ['#D97706', '#16A085', '#117864', '#94A3B8'],
            borderWidth: 2,
            borderColor: '#FFFFFF',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
        },
      },
    });

    return () => {
      barChart.destroy();
      doughChart.destroy();
    };
  }, [stats]);

  if (error) return <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>;

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Laboratory Operations Overview</h1>
        <p className="mt-1 text-sm text-[#516475]">Live counts across registered patients, appointments, payments, and issued reports.</p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {[
          { label: 'Patients', value: stats?.totalPatients ?? '—' },
          { label: 'Active Tests', value: stats?.totalTests ?? '—' },
          { label: 'Appointments', value: stats?.totalAppointments ?? '—' },
          { label: 'Pending', value: stats?.pendingAppointments ?? '—' },
          { label: 'Completed', value: stats?.completedAppointments ?? '—' },
          { label: 'Total Payments', value: stats ? formatCurrency(stats.totalRevenue) : '—' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[#DCEBE4] bg-white p-5">
            <p className="text-xs text-[#516475]">{kpi.label}</p>
            <p className="mt-2 font-display text-xl font-bold tabular-nums text-[#263746]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Chart.js Visualizations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#DCEBE4] bg-white p-6 lg:col-span-8">
          <h2 className="font-display text-base font-semibold text-[#263746]">Monthly Booking Statistics</h2>
          <p className="mt-0.5 text-xs text-[#516475]">Six-month volume of scheduled vs completed laboratory visits</p>
          <div className="mt-5 h-64">
            <canvas ref={barRef} />
          </div>
        </div>
        <div className="rounded-xl border border-[#DCEBE4] bg-white p-6 lg:col-span-4">
          <h2 className="font-display text-base font-semibold text-[#263746]">Appointment Status Mix</h2>
          <p className="mt-0.5 text-xs text-[#516475]">Current distribution across workflow stages</p>
          <div className="mt-5 h-64">
            <canvas ref={doughnutRef} />
          </div>
        </div>
      </div>

      {/* Recent Appointments */}
      <section className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
        <div className="flex items-center justify-between border-b border-[#DCEBE4] px-6 py-4">
          <h2 className="font-display text-base font-semibold text-[#263746]">Recent Appointments</h2>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'admin-appointments' })}
            className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
          >
            Manage all
          </button>
        </div>
        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EDF5F1] text-xs font-semibold text-[#516475]">
                <th className="px-6 py-3">Booking ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Test</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF5F1]">
              {(stats?.recentAppointments || []).map((a) => (
                <tr key={a.id} className="hover:bg-[#F4FAF7]/50">
                  <td className="px-6 py-3 font-mono text-xs font-medium text-[#263746]">{a.bookingId}</td>
                  <td className="px-4 py-3 text-[#263746]">{a.patientName}</td>
                  <td className="px-4 py-3 text-[#516475]">{a.testName}</td>
                  <td className="px-4 py-3 text-xs tabular-nums text-[#516475]">{formatDateReadable(a.appointmentDate)}</td>
                  <td className={`px-4 py-3 text-xs ${appointmentStatusTone(a.status)}`}>{a.status}</td>
                  <td className={`px-6 py-3 text-right text-xs ${paymentStatusTone(a.paymentStatus)}`}>{a.paymentStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ManagePatientsView() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState({ fullName: '', phone: '', address: '', isActive: true });
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    apiRequest<{ patients: Patient[] }>(`/api/admin/patients?search=${encodeURIComponent(search)}`)
      .then((res) => setPatients(res.patients))
      .catch(() => {});
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = (p: Patient) => {
    setEditing(p);
    setForm({ fullName: p.fullName, phone: p.phone, address: p.address, isActive: p.isActive });
  };

  const saveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await apiRequest(`/api/admin/patients/${editing.id}`, {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    setEditing(null);
    setMsg('Patient record updated.');
    load();
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Manage Patients</h1>
          <p className="mt-1 text-sm text-[#516475]">Search registered patients, update contact records, or manage account status.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7F91A0]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, email..."
            className={`${inputCls} pl-9`}
          />
        </div>
      </div>

      {msg && <div className="rounded-lg bg-[#D5F5E3] px-4 py-2.5 text-sm font-medium text-[#0E6251]">{msg}</div>}

      <div className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCEBE4] bg-[#F4FAF7]/60 text-xs font-semibold text-[#516475]">
                <th className="px-6 py-3">Patient ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email & Phone</th>
                <th className="px-4 py-3">Gender / DOB</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF5F1]">
              {patients.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4FAF7]/50">
                  <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#117864]">{p.patientCode}</td>
                  <td className="px-4 py-3.5 font-medium text-[#263746]">{p.fullName}</td>
                  <td className="px-4 py-3.5 text-xs text-[#516475]">
                    <div>{p.email}</div>
                    <div className="tabular-nums">{p.phone}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#516475]">
                    {p.gender} · <span className="tabular-nums">{formatDateReadable(p.dob)}</span>
                  </td>
                  <td className={`px-4 py-3.5 text-xs font-semibold ${p.isActive ? 'text-[#117864]' : 'text-rose-700'}`}>
                    {p.isActive ? 'Active' : 'Deactivated'}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(editing)} title={`Edit Patient · ${editing?.patientCode || ''}`} onClose={() => setEditing(null)}>
        <form onSubmit={saveEdit} className="space-y-4">
          <Field label="Full Name">
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Phone Number">
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Address">
            <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
          </Field>
          <label className="flex items-center gap-2.5 text-sm font-medium text-[#263746]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-[#16A085]"
            />
            Account Active (allow sign-in & bookings)
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className={secondaryBtnCls}>Cancel</button>
            <button type="submit" className={primaryBtnCls}>Save Patient</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function ManageTestsView({ onTestsChanged }: { onTestsChanged: () => void }) {
  const [tests, setTests] = useState<DiagnosticTest[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    code: '',
    name: '',
    category: 'Hematology',
    description: '',
    price: 450,
    preparation: 'No special fasting required.',
    reportTime: '12 hours',
    sampleType: 'Serum',
    parametersText: 'Primary Marker, Secondary Marker',
    popular: false,
    isActive: true,
  });
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiRequest<{ tests: DiagnosticTest[] }>('/api/tests?all=true')
      .then((res) => setTests(res.tests))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setError('');
    setForm({
      code: '',
      name: '',
      category: 'Hematology',
      description: '',
      price: 450,
      preparation: 'No special fasting required.',
      reportTime: '12 hours',
      sampleType: 'Serum',
      parametersText: '',
      popular: false,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (t: DiagnosticTest) => {
    setEditingId(t.id);
    setError('');
    setForm({
      code: t.code,
      name: t.name,
      category: t.category,
      description: t.description,
      price: t.price,
      preparation: t.preparation,
      reportTime: t.reportTime,
      sampleType: t.sampleType,
      parametersText: t.parameters.join(', '),
      popular: t.popular,
      isActive: t.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const parameters = form.parametersText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parameters.length === 0) {
      setError('Enter at least one test parameter separated by commas.');
      return;
    }
    const payload = {
      code: form.code,
      name: form.name,
      category: form.category,
      description: form.description,
      price: Number(form.price),
      preparation: form.preparation,
      reportTime: form.reportTime,
      sampleType: form.sampleType,
      parameters,
      popular: form.popular,
      isActive: form.isActive,
    };
    try {
      if (editingId) {
        await apiRequest(`/api/admin/tests/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiRequest('/api/admin/tests', { method: 'POST', body: JSON.stringify(payload) });
      }
      setModalOpen(false);
      load();
      onTestsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save test.');
    }
  };

  const handleDeactivate = async (id: number) => {
    await apiRequest(`/api/admin/tests/${id}`, { method: 'DELETE' });
    load();
    onTestsChanged();
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Manage Diagnostic Tests</h1>
          <p className="mt-1 text-sm text-[#516475]">Add new tests, adjust prices, or deactivate panels from the public catalog.</p>
        </div>
        <button type="button" onClick={openCreate} className={primaryBtnCls}>
          <Plus className="h-4 w-4" />
          Add Diagnostic Test
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCEBE4] bg-[#F4FAF7]/60 text-xs font-semibold text-[#516475]">
                <th className="px-6 py-3">Code</th>
                <th className="px-4 py-3">Test Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Report Time</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF5F1]">
              {tests.map((t) => (
                <tr key={t.id} className="hover:bg-[#F4FAF7]/50">
                  <td className="px-6 py-3.5 font-mono text-xs text-[#516475]">{t.code}</td>
                  <td className="px-4 py-3.5 font-medium text-[#263746]">{t.name}</td>
                  <td className="px-4 py-3.5 text-xs text-[#516475]">{t.category}</td>
                  <td className="px-4 py-3.5 text-xs text-[#516475]">{t.reportTime}</td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#263746]">{formatCurrency(t.price)}</td>
                  <td className={`px-4 py-3.5 text-xs font-semibold ${t.isActive ? 'text-[#117864]' : 'text-[#7F91A0]'}`}>
                    {t.isActive ? 'Active' : 'Inactive'}
                  </td>
                  <td className="px-6 py-3.5 text-right space-x-3 whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(t)} className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer">
                      Edit
                    </button>
                    {t.isActive && (
                      <button type="button" onClick={() => handleDeactivate(t.id)} className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer">
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title={editingId ? 'Edit Diagnostic Test' : 'Add New Diagnostic Test'} onClose={() => setModalOpen(false)} maxWidth="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-4">
          {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">{error}</div>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Test Code">
              <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={`${inputCls} font-mono uppercase`} placeholder="TST-CRP" />
            </Field>
            <Field label="Category">
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} placeholder="Immunology" />
            </Field>
            <Field label="Price (INR ₹)">
              <input required type="number" step="1" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className={inputCls} />
            </Field>
          </div>
          <Field label="Test Name">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="C-Reactive Protein (CRP)" />
          </Field>
          <Field label="Description">
            <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Sample Type">
              <input required value={form.sampleType} onChange={(e) => setForm({ ...form, sampleType: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Estimated Report Time">
              <input required value={form.reportTime} onChange={(e) => setForm({ ...form, reportTime: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <Field label="Preparation Instructions">
            <input required value={form.preparation} onChange={(e) => setForm({ ...form, preparation: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Included Parameters (comma-separated)">
            <input required value={form.parametersText} onChange={(e) => setForm({ ...form, parametersText: e.target.value })} className={inputCls} placeholder="hs-CRP, Inflammation Risk Index" />
          </Field>
          <div className="flex flex-wrap gap-6 pt-1 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.popular} onChange={(e) => setForm({ ...form, popular: e.target.checked })} className="h-4 w-4 accent-[#16A085]" />
              Feature on Home Page
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-[#16A085]" />
              Active in Catalog
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={secondaryBtnCls}>Cancel</button>
            <button type="submit" className={primaryBtnCls}>{editingId ? 'Save Changes' : 'Create Test'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function ManageAppointmentsView() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (statusFilter !== 'All') params.set('status', statusFilter);
    if (dateFilter) params.set('date', dateFilter);
    apiRequest<{ appointments: Appointment[] }>(`/api/appointments?${params.toString()}`)
      .then((res) => setAppointments(res.appointments))
      .catch(() => {});
  }, [search, statusFilter, dateFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: number, status: AppointmentStatus) => {
    await apiRequest(`/api/admin/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Manage Appointments</h1>
        <p className="mt-1 text-sm text-[#516475]">Search by booking ID, filter by date or status, and update workflow stages.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#DCEBE4] bg-white p-4 sm:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search booking ID, patient, test..."
          className={inputCls}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputCls}>
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCEBE4] bg-[#F4FAF7]/60 text-xs font-semibold text-[#516475]">
                <th className="px-6 py-3">Booking ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Diagnostic Test</th>
                <th className="px-4 py-3">Date & Slot</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Update Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF5F1]">
              {appointments.map((a) => (
                <tr key={a.id} className="hover:bg-[#F4FAF7]/50">
                  <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#263746]">{a.bookingId}</td>
                  <td className="px-4 py-3.5 text-xs">
                    <div className="font-medium text-[#263746]">{a.patientName}</div>
                    <div className="font-mono text-[#7F91A0]">{a.patientCode}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <div className="font-medium text-[#263746]">{a.testName}</div>
                    {a.selectedTests && a.selectedTests.length > 1 && (
                      <div className="text-[#516475]">{a.selectedTests.length} tests included</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#516475]">
                    <div className="tabular-nums text-[#263746]">{formatDateReadable(a.appointmentDate)}</div>
                    <div>{a.timeSlot}</div>
                  </td>
                  <td className={`px-4 py-3.5 text-xs ${paymentStatusTone(a.paymentStatus)}`}>{a.paymentStatus}</td>
                  <td className={`px-4 py-3.5 text-xs ${appointmentStatusTone(a.status)}`}>{a.status}</td>
                  <td className="px-6 py-3.5 text-right">
                    <select
                      aria-label={`Update status for ${a.bookingId}`}
                      value={a.status}
                      onChange={(e) => updateStatus(a.id, e.target.value as AppointmentStatus)}
                      className="rounded-lg border border-[#CBDAD3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#263746]"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ManagePaymentsView() {
  const [payments, setPayments] = useState<Payment[]>([]);

  const load = useCallback(() => {
    apiRequest<{ payments: Payment[] }>('/api/payments')
      .then((res) => setPayments(res.payments))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: number, status: PaymentStatus) => {
    await apiRequest(`/api/admin/payments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Manage Payments</h1>
        <p className="mt-1 text-sm text-[#516475]">Inspect transaction references, verify settlements, and update payment statuses.</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCEBE4] bg-[#F4FAF7]/60 text-xs font-semibold text-[#516475]">
                <th className="px-6 py-3">Reference</th>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF5F1]">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4FAF7]/50">
                  <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#263746]">{p.reference}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#516475]">{p.bookingId}</td>
                  <td className="px-4 py-3.5 font-medium text-[#263746]">{p.patientName}</td>
                  <td className="px-4 py-3.5 text-xs text-[#516475]">{p.method}</td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#263746]">{formatCurrency(p.amount)}</td>
                  <td className={`px-4 py-3.5 text-xs ${paymentStatusTone(p.status)}`}>{p.status}</td>
                  <td className="px-6 py-3.5 text-right">
                    <select
                      aria-label={`Payment status for ${p.reference}`}
                      value={p.status}
                      onChange={(e) => updateStatus(p.id, e.target.value as PaymentStatus)}
                      className="rounded-lg border border-[#CBDAD3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#263746]"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ManageReportsView() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reports, setReports] = useState<DiagnosticReport[]>([]);
  const [appointmentId, setAppointmentId] = useState<number | ''>('');
  const [pathologistName, setPathologistName] = useState('Dr. Kavita Rao, MD (Pathology)');
  const [summaryResult, setSummaryResult] = useState('');
  const [notes, setNotes] = useState('');
  const [parameters, setParameters] = useState<ReportParameter[]>([
    { name: 'Hemoglobin', value: '', unit: 'g/dL', referenceRange: '12.0 - 16.0', flag: 'Normal' },
  ]);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    Promise.all([
      apiRequest<{ appointments: Appointment[] }>('/api/appointments'),
      apiRequest<{ reports: DiagnosticReport[] }>('/api/reports'),
    ])
      .then(([aRes, rRes]) => {
        const eligible = aRes.appointments.filter((a) => !a.reportId && a.status !== 'Cancelled');
        setAppointments(eligible);
        setReports(rRes.reports);
        if (eligible.length > 0 && !appointmentId) setAppointmentId(eligible[0].id);
      })
      .catch(() => {});
  }, [appointmentId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setAttachmentName(null);
      setAttachmentDataUrl(null);
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setMsg({ type: 'err', text: 'Attachment must be 3 MB or smaller.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachmentName(file.name);
      setAttachmentDataUrl(typeof reader.result === 'string' ? reader.result : null);
    };
    reader.readAsDataURL(file);
  };

  const addParam = () => {
    setParameters((prev) => [...prev, { name: '', value: '', unit: '', referenceRange: '', flag: 'Normal' }]);
  };

  const updateParam = (idx: number, patch: Partial<ReportParameter>) => {
    setParameters((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const removeParam = (idx: number) => {
    setParameters((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!appointmentId) return;
    setMsg(null);
    setSaving(true);
    try {
      const cleanParams = parameters.filter((p) => p.name.trim() && p.value.trim());
      const res = await apiRequest<{ report: DiagnosticReport }>('/api/admin/reports', {
        method: 'POST',
        body: JSON.stringify({
          appointmentId: Number(appointmentId),
          pathologistName,
          summaryResult,
          notes,
          parameters: cleanParams,
          attachmentName,
          attachmentDataUrl,
        }),
      });
      setMsg({
        type: 'ok',
        text: `Report ${res.report.reportCode} published and PDF ready for patient download.`,
      });
      setSummaryResult('');
      setNotes('');
      setAttachmentName(null);
      setAttachmentDataUrl(null);
      setAppointmentId('');
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Unable to upload report.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Upload Diagnostic Reports</h1>
        <p className="mt-1 text-sm text-[#516475]">
          Enter verified clinical values to automatically generate downloadable PDF reports for patients.
        </p>
      </div>

      {msg && (
        <div className={`rounded-lg px-4 py-3 text-sm ${msg.type === 'ok' ? 'bg-[#D5F5E3] font-medium text-[#0E6251]' : 'border border-rose-200 bg-rose-50 text-rose-800'}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={handlePublish} className="space-y-5 rounded-xl border border-[#DCEBE4] bg-white p-6">
        <h2 className="font-display text-base font-semibold text-[#263746]">Publish New Laboratory Report</h2>
        {appointments.length === 0 ? (
          <EmptyState
            title="All active appointments already have reports"
            description="When patients book new appointments, they will appear here for pathologist result entry."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Select Appointment">
                <select
                  required
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(Number(e.target.value))}
                  className={inputCls}
                >
                  <option value="">Choose booking...</option>
                  {appointments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.bookingId} — {a.patientName} ({a.testName})
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Reviewing Pathologist">
                <input
                  required
                  value={pathologistName}
                  onChange={(e) => setPathologistName(e.target.value)}
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#263746]">Measured Clinical Parameters</span>
                <button type="button" onClick={addParam} className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer">
                  + Add Row
                </button>
              </div>
              <div className="space-y-2.5">
                {parameters.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      placeholder="Parameter"
                      value={p.name}
                      onChange={(e) => updateParam(idx, { name: e.target.value })}
                      className={`${inputCls} col-span-4 py-2 text-xs`}
                    />
                    <input
                      placeholder="Value"
                      value={p.value}
                      onChange={(e) => updateParam(idx, { value: e.target.value })}
                      className={`${inputCls} col-span-2 py-2 text-xs font-mono`}
                    />
                    <input
                      placeholder="Unit"
                      value={p.unit}
                      onChange={(e) => updateParam(idx, { unit: e.target.value })}
                      className={`${inputCls} col-span-2 py-2 text-xs`}
                    />
                    <input
                      placeholder="Ref. Range"
                      value={p.referenceRange}
                      onChange={(e) => updateParam(idx, { referenceRange: e.target.value })}
                      className={`${inputCls} col-span-2 py-2 text-xs`}
                    />
                    <select
                      value={p.flag}
                      onChange={(e) => updateParam(idx, { flag: e.target.value as 'Normal' | 'Low' | 'High' })}
                      className={`${inputCls} col-span-1 py-2 px-1 text-xs`}
                    >
                      <option value="Normal">OK</option>
                      <option value="Low">Low</option>
                      <option value="High">High</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeParam(idx)}
                      aria-label="Remove row"
                      className="col-span-1 flex justify-center text-[#7F91A0] hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <Field label="Clinical Summary Result">
              <textarea
                required
                minLength={5}
                rows={2}
                value={summaryResult}
                onChange={(e) => setSummaryResult(e.target.value)}
                className={inputCls}
                placeholder="e.g., All measured parameters fall within normal reference intervals."
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Pathologist Notes (Optional)">
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputCls}
                  placeholder="Follow-up advice or dietary recommendation"
                />
              </Field>
              <Field label="Optional Attachment (PDF/PNG/JPG, max 3MB)">
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  className="block w-full rounded-lg border border-[#CBDAD3] bg-white px-3 py-2 text-xs text-[#516475] file:mr-3 file:rounded file:border-0 file:bg-[#F4FAF7] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#117864]"
                />
              </Field>
            </div>

            <button type="submit" disabled={saving || !appointmentId} className={primaryBtnCls}>
              {saving ? 'Publishing Report...' : 'Publish Report & Generate PDF'}
            </button>
          </>
        )}
      </form>

      <section className="overflow-hidden rounded-xl border border-[#DCEBE4] bg-white">
        <div className="border-b border-[#DCEBE4] px-6 py-4">
          <h2 className="font-display text-base font-semibold text-[#263746]">Published Diagnostic Reports</h2>
        </div>
        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EDF5F1] text-xs font-semibold text-[#516475]">
                <th className="px-6 py-3">Report Code</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Test</th>
                <th className="px-4 py-3">Issued Date</th>
                <th className="px-6 py-3 text-right">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF5F1]">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-[#F4FAF7]/50">
                  <td className="px-6 py-3 font-mono text-xs font-medium text-[#117864]">{r.reportCode}</td>
                  <td className="px-4 py-3 font-medium text-[#263746]">{r.patientName}</td>
                  <td className="px-4 py-3 text-xs text-[#516475]">{r.testName}</td>
                  <td className="px-4 py-3 text-xs tabular-nums text-[#516475]">{formatDateReadable(r.reportDate)}</td>
                  <td className="px-6 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => downloadProtectedFile(`/api/reports/${r.id}/pdf`, `${r.reportCode}.pdf`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
