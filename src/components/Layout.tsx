import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo, primaryBtnCls } from './ui';
import type { Role } from '../types';
import type { Route } from '../lib/media';

interface PublicLayoutProps {
  route: Route;
  role: Role | null;
  onNavigate: (r: Route) => void;
  children: ReactNode;
}

export function PublicLayout({ route, role, onNavigate, children }: PublicLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; target: Route; active: boolean }[] = [
    { label: 'Home', target: { name: 'home' }, active: route.name === 'home' },
    { label: 'Tests', target: { name: 'tests' }, active: route.name === 'tests' || route.name === 'test-detail' },
    { label: 'About', target: { name: 'about' }, active: route.name === 'about' },
    { label: 'Contact', target: { name: 'contact' }, active: route.name === 'contact' },
    {
      label: role === 'admin' ? 'Admin' : role === 'patient' ? 'Dashboard' : 'Sign In',
      target: role === 'admin' ? { name: 'admin-dashboard' } : role === 'patient' ? { name: 'patient-dashboard' } : { name: 'login' },
      active: route.name === 'login' || route.name === 'register' || route.name === 'forgot-password',
    },
  ];

  const ctaLabel = role === 'admin' ? 'Admin Console' : role === 'patient' ? 'Book Test' : 'Book Your Test';
  const ctaTarget: Route =
    role === 'admin'
      ? { name: 'admin-dashboard' }
      : role === 'patient'
      ? { name: 'patient-book' }
      : { name: 'patient-book' };

  const go = (r: Route) => {
    setMobileOpen(false);
    onNavigate(r);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#263746]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#DCEBE4] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => go({ name: 'home' })}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A085] rounded-md cursor-pointer"
          >
            <BrandLogo />
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item.target)}
                className={`whitespace-nowrap shrink-0 text-sm font-medium transition-colors cursor-pointer pb-0.5 ${
                  item.active
                    ? 'text-[#117864] border-b-2 border-[#16A085]'
                    : 'text-[#516475] hover:text-[#117864] border-b-2 border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="hidden md:flex items-center shrink-0">
            <button type="button" onClick={() => go(ctaTarget)} className={`${primaryBtnCls} py-2 px-4 text-xs sm:text-sm`}>
              {ctaLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden rounded-lg p-2 text-[#263746] hover:bg-[#F4FAF7]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#DCEBE4] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => go(item.target)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    item.active ? 'bg-[#F4FAF7] text-[#117864]' : 'text-[#263746] hover:bg-[#F4FAF7]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => go({ name: 'admin-login' })}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#516475] hover:bg-[#F4FAF7]"
              >
                Staff & Admin Portal
              </button>
              <button type="button" onClick={() => go(ctaTarget)} className={`${primaryBtnCls} mt-2 w-full`}>
                {ctaLabel}
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Commercial Footer */}
      <footer className="border-t border-[#DCEBE4] bg-[#F4FAF7]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <BrandLogo />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#516475]">
                Accredited diagnostic laboratory services designed around accuracy, transparent pricing, and fast digital reporting for patients and families.
              </p>
              <p className="mt-4 text-xs text-[#516475]">
                Owner: Mohammed Rafiq · Mon–Sat, 7:00 AM – 6:00 PM
              </p>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-[#263746]">Navigation</h4>
              <ul className="mt-3 space-y-2 text-sm text-[#516475]">
                <li>
                  <button type="button" onClick={() => go({ name: 'home' })} className="hover:text-[#117864] cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go({ name: 'tests' })} className="hover:text-[#117864] cursor-pointer">
                    Diagnostic Tests
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go({ name: 'about' })} className="hover:text-[#117864] cursor-pointer">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go({ name: 'contact' })} className="hover:text-[#117864] cursor-pointer">
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-[#263746]">Portals & Support</h4>
              <ul className="mt-3 space-y-2 text-sm text-[#516475]">
                <li>
                  <button type="button" onClick={() => go({ name: 'login' })} className="hover:text-[#117864] cursor-pointer">
                    Patient Login
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go({ name: 'register' })} className="hover:text-[#117864] cursor-pointer">
                    Patient Registration
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go({ name: 'admin-login' })} className="hover:text-[#117864] cursor-pointer">
                    Admin Portal
                  </button>
                </li>
                <li className="pt-1 text-xs text-[#516475]">rafiraheem09@gmail.com</li>
                <li className="text-xs tabular-nums text-[#516475]">Helpline: 8778878693</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#DCEBE4] pt-6 text-xs text-[#516475] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} DIAGOCARE Diagnostics · Owned by Mohammed Rafiq. All rights reserved.</p>
            <p>ISO-aligned clinical quality · Encrypted patient records</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
