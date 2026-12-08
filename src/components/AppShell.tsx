import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const STUDENT_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/domain-explorer', label: 'Domain Explorer', icon: 'explore' },
  { to: '/assessments', label: 'Assessment Centre', icon: 'fact_check' },
  { to: '/skill-gap', label: 'Skill Gap Analysis', icon: 'radar' },
  { to: '/courses', label: 'Courses', icon: 'menu_book' },
  { to: '/roadmap', label: 'Career Roadmap', icon: 'route' },
  { to: '/mock-interview', label: 'AI Mock Interview', icon: 'smart_toy' },
];

export const BrandMark: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'sm' }) => (
  <div
    className={`${
      size === 'md' ? 'w-9 h-9' : 'w-8 h-8'
    } rounded-DEFAULT bg-light-primary flex items-center justify-center text-light-on-primary shrink-0`}
  >
    <svg width={size === 'md' ? 20 : 18} height={size === 'md' ? 20 : 18} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 17L10 7L14 13L20 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="4" cy="17" r="2.2" fill="#6CD3F7" />
      <circle cx="20" cy="5" r="2.2" fill="#6CD3F7" />
    </svg>
  </div>
);

interface AppShellProps {
  title: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ title, headerRight, children }) => {
  const { pathname } = useLocation();
  const { profile, skillAnalysis, isDemoMode } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = profile.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-5">
      <div className="flex flex-col gap-7">
        <Link to="/" className="flex items-center gap-2.5 px-2" onClick={() => setMobileOpen(false)}>
          <BrandMark />
          <span className="font-headline text-title-md text-light-primary">INTERBRIDGE</span>
        </Link>

        <nav aria-label="Application" className="flex flex-col gap-1">
          {STUDENT_NAV.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-DEFAULT font-label text-label-lg transition-colors ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-light-outline-variant/50 flex flex-col gap-1">
          <span className="px-3 font-label text-label-sm text-light-on-surface-variant">ECOSYSTEM PORTALS</span>
          <Link
            to="/college"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">account_balance</span>
            <span>College Portal (Demo)</span>
          </Link>
          <Link
            to="/industry"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">precision_manufacturing</span>
            <span>Industry Portal (Demo)</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {isDemoMode && (
          <div className="px-3 py-1.5 rounded-DEFAULT bg-cyan-tint text-on-cyan-tint font-label text-label-sm text-center">
            Local Demo Mode
          </div>
        )}
        <Link
          to="/onboarding"
          onClick={() => setMobileOpen(false)}
          className="p-3 rounded-md bg-light-surface border border-light-outline-variant/60 flex items-center gap-3 hover:border-light-secondary transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-label text-label-md text-light-on-surface truncate">{profile.fullName}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              {profile.branchId} · Sem {profile.semester} ·{' '}
              <span className="font-mono text-cyan-accent tabular-nums">{skillAnalysis.readinessScore}%</span>
            </p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface">
      {/* Desktop Sidebar */}
      <aside className="w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant/60 min-h-screen hidden lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-light-primary/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-light-surface-container-lowest min-h-screen z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="min-h-16 py-2 bg-light-surface-container-lowest border-b border-light-outline-variant/60 px-4 sm:px-6 lg:px-8 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden shrink-0 p-2 rounded-DEFAULT border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
            </button>
            <h1 className="font-headline text-headline-sm text-light-primary truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">{headerRight}</div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1200px] w-full">{children}</main>
      </div>
    </div>
  );
};
