import { useEffect, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { AuthSession } from '../types';
import type { Route } from '../lib/media';
import { Field, inputCls, primaryBtnCls } from './ui';

export function PatientLoginPage({
  onAuth,
  onNavigate,
  redirectAfter,
}: {
  onAuth: (session: AuthSession) => void;
  onNavigate: (r: Route) => void;
  redirectAfter?: Route;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await apiRequest<AuthSession>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onAuth(session);
      onNavigate(redirectAfter || { name: 'patient-dashboard' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#DCEBE4] bg-white p-8 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D5F5E3] text-[#117864]">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#263746]">
          Patient Sign In
        </h1>
        <p className="mt-1.5 text-sm text-[#516475]">
          Access your appointments, payment history, and verified PDF lab reports.
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Email Address">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              placeholder="name@example.com"
              autoComplete="email"
            />
          </Field>
          <Field label="Password">
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </Field>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'forgot-password' })}
              className="text-xs font-semibold text-[#117864] hover:underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>
          <button type="submit" disabled={loading} className={`${primaryBtnCls} w-full`}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#EDF5F1] pt-5 text-center text-sm text-[#516475]">
          New patient?{' '}
          <button
            type="button"
            onClick={() => onNavigate({ name: 'register' })}
            className="font-semibold text-[#117864] hover:underline cursor-pointer"
          >
            Create an account
          </button>
        </div>
        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'admin-login' })}
            className="text-xs font-medium text-[#7F91A0] hover:text-[#263746] cursor-pointer"
          >
            Laboratory Staff & Administrator Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

export function PatientRegisterPage({
  onAuth,
  onNavigate,
}: {
  onAuth: (session: AuthSession) => void;
  onNavigate: (r: Route) => void;
}) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    dob: '1998-04-15',
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setLoading(true);
    try {
      const session = await apiRequest<AuthSession>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          dob: form.dob,
          gender: form.gender,
          address: form.address,
          password: form.password,
        }),
      });
      onAuth(session);
      onNavigate({ name: 'patient-dashboard' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#DCEBE4] bg-white p-8 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D5F5E3] text-[#117864]">
          <UserPlus className="h-5 w-5" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#263746]">
          Patient Registration
        </h1>
        <p className="mt-1.5 text-sm text-[#516475]">
          A unique Patient ID is automatically generated upon registration. Passwords are protected with BCrypt hashing.
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full Name">
              <input
                required
                minLength={2}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={inputCls}
                placeholder="Jane Doe"
              />
            </Field>
            <Field label="Email Address">
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
                placeholder="jane@example.com"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Phone Number">
              <input
                required
                minLength={7}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputCls}
                placeholder="+1 555 234 5678"
              />
            </Field>
            <Field label="Date of Birth">
              <input
                required
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className={inputCls}
              />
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
            <input
              required
              minLength={5}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputCls}
              placeholder="Street, apartment, city"
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Password" hint="Minimum 6 characters">
              <input
                required
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={inputCls}
                placeholder="Create a password"
                autoComplete="new-password"
              />
            </Field>
            <Field label="Confirm Password">
              <input
                required
                type="password"
                minLength={6}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className={inputCls}
                placeholder="Re-enter password"
                autoComplete="new-password"
              />
            </Field>
          </div>

          <button type="submit" disabled={loading} className={`${primaryBtnCls} mt-2 w-full`}>
            {loading ? 'Creating Account...' : 'Register Patient Account'}
          </button>
        </form>

        <p className="mt-6 border-t border-[#EDF5F1] pt-5 text-center text-sm text-[#516475]">
          Already registered?{' '}
          <button
            type="button"
            onClick={() => onNavigate({ name: 'login' })}
            className="font-semibold text-[#117864] hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage({ onNavigate }: { onNavigate: (r: Route) => void }) {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string; demoResetCode: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setDemoCode(res.demoResetCode);
      setMsg(res.message);
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, code, newPassword }),
      });
      setMsg(res.message);
      setStep('request');
      setDemoCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#DCEBE4] bg-white p-8 shadow-xs">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263746]">Reset Password</h1>
        <p className="mt-1.5 text-sm text-[#516475]">
          Recover access to your DIAGOCARE patient account using a temporary verification code.
        </p>

        {error && <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
        {msg && <div className="mt-5 rounded-lg bg-[#D5F5E3] px-4 py-3 text-sm font-medium text-[#0E6251]">{msg}</div>}
        {demoCode && (
          <div className="mt-3 rounded-lg border border-[#DCEBE4] bg-[#F4FAF7] px-4 py-2.5 text-xs text-[#263746]">
            Verification code (demo): <span className="font-mono font-semibold">{demoCode}</span>
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleRequest} className="mt-6 space-y-4">
            <Field label="Registered Email Address">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                placeholder="name@example.com"
              />
            </Field>
            <button type="submit" disabled={loading} className={`${primaryBtnCls} w-full`}>
              {loading ? 'Generating Code...' : 'Request Reset Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <Field label="Verification Code">
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={`${inputCls} font-mono uppercase`}
                placeholder="Enter code"
              />
            </Field>
            <Field label="New Password">
              <input
                required
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputCls}
                placeholder="Minimum 6 characters"
              />
            </Field>
            <button type="submit" disabled={loading} className={`${primaryBtnCls} w-full`}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[#EDF5F1] pt-5 text-center text-sm">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'login' })}
            className="font-semibold text-[#117864] hover:underline cursor-pointer"
          >
            Back to Patient Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginPage({
  onAuth,
  onNavigate,
}: {
  onAuth: (session: AuthSession) => void;
  onNavigate: (r: Route) => void;
}) {
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest<{ needsSetup: boolean }>('/api/auth/admin-status')
      .then((res) => setNeedsSetup(res.needsSetup))
      .catch(() => setNeedsSetup(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = needsSetup ? '/api/auth/admin-setup' : '/api/auth/admin-login';
      const body = needsSetup ? { fullName, email, password } : { email, password };
      const session = await apiRequest<AuthSession>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      onAuth(session);
      onNavigate({ name: 'admin-dashboard' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#DCEBE4] bg-white p-8 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#263746] text-white">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#263746]">
          {needsSetup ? 'Initialize Admin Account' : 'Administrator Sign In'}
        </h1>
        <p className="mt-1.5 text-sm text-[#516475]">
          {needsSetup
            ? 'No administrator password is configured yet. Create your laboratory administrator credentials to lock and access the console.'
            : 'Secure management console for patients, diagnostic tests, appointments, payments, and lab reports.'}
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {needsSetup === null ? (
          <div className="mt-6 h-32 animate-pulse rounded-xl bg-[#F4FAF7]" />
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {needsSetup && (
              <Field label="Administrator Full Name">
                <input
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputCls}
                  placeholder="Dr. Kavita Rao"
                />
              </Field>
            )}
            <Field label="Administrator Email">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                placeholder="admin@diagocare.org"
                autoComplete="email"
              />
            </Field>
            <Field
              label="Password"
              hint={needsSetup ? 'Minimum 8 characters. Stored securely with BCrypt.' : undefined}
            >
              <input
                required
                type="password"
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                placeholder={needsSetup ? 'Create a strong password' : 'Enter administrator password'}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
              />
            </Field>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-lg bg-[#263746] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1C2A36] disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Please wait...' : needsSetup ? 'Claim Administrator Console' : 'Sign In to Admin Console'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[#EDF5F1] pt-5 text-center">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'login' })}
            className="text-xs font-medium text-[#516475] hover:text-[#117864] cursor-pointer"
          >
            Return to Patient Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
