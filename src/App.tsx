/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { PublicLayout } from './components/Layout';
import {
  AboutPage,
  ContactPage,
  HomePage,
  TestDetailPage,
  TestsCatalogPage,
} from './components/PublicPages';
import {
  AdminLoginPage,
  ForgotPasswordPage,
  PatientLoginPage,
  PatientRegisterPage,
} from './components/AuthPages';
import { PatientPortal } from './components/PatientPortal';
import { AdminPortal } from './components/AdminPortal';
import { apiRequest, setAuthToken } from './lib/api';
import type { Route } from './lib/media';
import type { AdminUser, AuthSession, DiagnosticTest, Patient, Role } from './types';

function isPatientRoute(r: Route): boolean {
  return r.name.startsWith('patient-');
}

function isAdminRoute(r: Route): boolean {
  return r.name.startsWith('admin-') && r.name !== 'admin-login';
}

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [pendingRoute, setPendingRoute] = useState<Route | undefined>(undefined);
  const [tests, setTests] = useState<DiagnosticTest[]>([]);
  const [role, setRole] = useState<Role | null>(null);
  const [user, setUser] = useState<Patient | AdminUser | null>(null);

  const loadTests = useCallback(() => {
    apiRequest<{ tests: DiagnosticTest[] }>('/api/tests')
      .then((res) => setTests(res.tests))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const navigate = useCallback(
    (next: Route) => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (isPatientRoute(next) && role !== 'patient') {
        setPendingRoute(next);
        setRoute({ name: 'login' });
        return;
      }
      if (isAdminRoute(next) && role !== 'admin') {
        setRoute({ name: 'admin-login' });
        return;
      }
      setRoute(next);
    },
    [role]
  );

  const handleAuth = useCallback((session: AuthSession) => {
    setAuthToken(session.token);
    setRole(session.role);
    setUser(session.user);
    if (session.role === 'patient') {
      setPendingRoute(undefined);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    setRole(null);
    setUser(null);
    setPendingRoute(undefined);
    setRoute({ name: 'home' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Render authenticated Patient Portal
  if (isPatientRoute(route) && role === 'patient' && user) {
    return (
      <PatientPortal
        route={route}
        patient={user as Patient}
        tests={tests}
        onNavigate={navigate}
        onUpdatePatient={(updated) => setUser(updated)}
        onLogout={handleLogout}
      />
    );
  }

  // Render authenticated Admin Console
  if (isAdminRoute(route) && role === 'admin' && user) {
    return (
      <AdminPortal
        route={route}
        admin={user as AdminUser}
        onNavigate={navigate}
        onTestsChanged={loadTests}
        onLogout={handleLogout}
      />
    );
  }

  // Render Public Pages & Auth Screens
  return (
    <PublicLayout route={route} role={role} onNavigate={navigate}>
      {route.name === 'home' && <HomePage tests={tests} onNavigate={navigate} />}
      {route.name === 'about' && <AboutPage onNavigate={navigate} />}
      {route.name === 'tests' && (
        <TestsCatalogPage tests={tests} initialCategory={route.category} onNavigate={navigate} />
      )}
      {route.name === 'test-detail' && (
        <TestDetailPage test={tests.find((t) => t.id === route.testId)} onNavigate={navigate} />
      )}
      {route.name === 'contact' && <ContactPage />}
      {route.name === 'login' && (
        <PatientLoginPage
          onAuth={handleAuth}
          onNavigate={navigate}
          redirectAfter={pendingRoute}
        />
      )}
      {route.name === 'register' && <PatientRegisterPage onAuth={handleAuth} onNavigate={navigate} />}
      {route.name === 'forgot-password' && <ForgotPasswordPage onNavigate={navigate} />}
      {route.name === 'admin-login' && <AdminLoginPage onAuth={handleAuth} onNavigate={navigate} />}
    </PublicLayout>
  );
}
