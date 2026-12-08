import React from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { CAREER_ROLES, ENGINEERING_BRANCHES, TECHNICAL_DOMAINS } from '../data/taxonomy';

export const CareerDomainExplorer: React.FC = () => {
  const { profile, updateProfile, activeRole, customRoles, skillAnalysis } = useApp();

  const branchDomains = TECHNICAL_DOMAINS.filter((d) => d.branchId === profile.branchId);
  const allRoles = [...CAREER_ROLES, ...customRoles];
  const branchRoles = allRoles.filter((r) => r.branchId === profile.branchId);

  const toggleDomain = (domainId: string) => {
    const exists = profile.selectedDomainIds.includes(domainId);
    const next = exists
      ? profile.selectedDomainIds.filter((id) => id !== domainId)
      : [...profile.selectedDomainIds, domainId];
    updateProfile({ selectedDomainIds: next });
  };

  return (
    <AppShell
      title="Career Domain Explorer"
      headerRight={
        <>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-tint text-on-cyan-tint font-label text-label-md">
            {profile.selectedDomainIds.length} Domains · 1 Target Role Selected
          </span>
          <Link
            to="/dashboard"
            className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            Save & View Dashboard
          </Link>
        </>
      }
    >
      {/* 1. Engineering Branch */}
      <section className="flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">1. Select Engineering Branch</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Choose a branch to inspect its industry-mapped technical domains.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {ENGINEERING_BRANCHES.map((branch) => {
            const active = profile.branchId === branch.id;
            const firstRole = allRoles.find((r) => r.branchId === branch.id);
            const firstDomains = TECHNICAL_DOMAINS.filter((d) => d.branchId === branch.id)
              .slice(0, 2)
              .map((d) => d.id);
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() =>
                  updateProfile({
                    branchId: branch.id,
                    selectedDomainIds: firstDomains,
                    primaryRoleId: firstRole?.id ?? profile.primaryRoleId,
                  })
                }
                className={`p-4 rounded-lg shadow-sm text-left flex flex-col gap-2 transition-colors ${
                  active
                    ? 'border-2 border-light-secondary bg-light-surface-container-lowest'
                    : 'border border-light-outline-variant/70 bg-light-surface-container-lowest hover:border-light-secondary'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-9 h-9 rounded-DEFAULT flex items-center justify-center ${
                      active
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container text-light-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {branch.icon}
                    </span>
                  </span>
                  {active && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-tint text-on-cyan-tint font-label text-label-sm">
                      Active
                    </span>
                  )}
                </div>
                <p className={`font-title text-title-md ${active ? 'text-light-primary' : 'text-light-on-surface'}`}>
                  {branch.code}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {TECHNICAL_DOMAINS.filter((d) => d.branchId === branch.id).length} Domains
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Technical Domains & 3. Target Job Role */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              2. Select Technical Domains ({profile.branchId})
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Technical assessments and role benchmarks are dynamically generated from your selected domains and target role—not your branch alone.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {branchDomains.map((domain) => {
              const selected = profile.selectedDomainIds.includes(domain.id);
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => toggleDomain(domain.id)}
                  className={`text-left p-5 rounded-lg shadow-sm flex flex-col gap-2 transition-colors ${
                    selected
                      ? 'border-2 border-light-secondary bg-light-surface-container-low/40'
                      : 'border border-light-outline-variant/70 bg-light-surface-container-lowest hover:border-light-secondary'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <h3 className={`font-title text-title-md ${selected ? 'text-light-primary' : 'text-light-on-surface'}`}>
                      {domain.name}
                    </h3>
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        selected ? 'text-light-secondary' : 'text-light-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {selected ? 'check_box' : 'check_box_outline_blank'}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{domain.description}</p>
                  {domain.demandTag && <span className="font-mono text-mono-sm text-cyan-accent mt-1">{domain.demandTag}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface mb-1">3. Target Job Role</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Select your primary target role to view required competencies.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {branchRoles.map((role) => {
              const selected = activeRole.id === role.id;
              return (
                <label
                  key={role.id}
                  className={`p-3.5 rounded-md flex items-center justify-between cursor-pointer transition-colors ${
                    selected
                      ? 'border-2 border-light-secondary bg-light-surface-container-low/40'
                      : 'border border-light-outline-variant/70 bg-light-surface-container-lowest hover:border-light-secondary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="role"
                      checked={selected}
                      onChange={() => updateProfile({ primaryRoleId: role.id })}
                      className="text-light-secondary focus:ring-light-secondary"
                    />
                    <div>
                      <p className={`font-title text-title-md ${selected ? 'text-light-primary' : 'text-light-on-surface'}`}>
                        {role.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{role.subtitle}</p>
                    </div>
                  </div>
                  {selected && (
                    <span className="font-mono text-mono-sm text-cyan-accent tabular-nums">
                      {skillAnalysis.readinessScore}% Fit
                    </span>
                  )}
                </label>
              );
            })}
          </div>

          <div className="pt-4 border-t border-light-outline-variant/50 flex flex-col gap-3">
            <h3 className="font-label text-label-lg text-light-on-surface">Role Description & Required Competencies</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">{activeRole.description}</p>
            <div className="flex flex-wrap gap-2">
              {activeRole.benchmarks.map((b) => (
                <span
                  key={b.competencyId}
                  className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-primary font-label text-label-sm"
                >
                  {b.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
};
