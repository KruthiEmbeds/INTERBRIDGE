import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import type { BranchId } from '../types';

export const IndustryPortal: React.FC = () => {
  const { profile, skillAnalysis, addCustomRole, customRoles } = useApp();
  const [roleTitle, setRoleTitle] = useState('');
  const [branchId, setBranchId] = useState<BranchId>('EEE');
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challenges, setChallenges] = useState([
    {
      id: 'ch-1',
      company: 'VoltDrive Mobility (Simulated)',
      title: 'CAN-FD BMS Telemetry Frame Parser',
      skills: ['Embedded C', 'CAN-FD', 'FreeRTOS'],
    },
  ]);

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTitle.trim()) return;
    addCustomRole({
      id: `role-custom-${Date.now()}`,
      branchId,
      domainIds: [],
      title: roleTitle.trim(),
      subtitle: 'Industry Benchmark · Custom',
      description: 'Custom industry-defined role competency profile.',
      isCustom: true,
      benchmarks: [
        {
          competencyId: 'comp-emb-c',
          name: 'Core Technical Implementation',
          category: 'CORE',
          targetScore: 85,
          importance: 'CRITICAL',
          prerequisites: [],
          industryRelevance: 'Defined by Industry Portal benchmark.',
        },
      ],
    });
    setRoleTitle('');
  };

  const handlePublishChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeTitle.trim()) return;
    setChallenges((prev) => [
      {
        id: `ch-${Date.now()}`,
        company: 'Partner Engineering Team (Simulated)',
        title: challengeTitle.trim(),
        skills: ['System Design', 'Practical Debugging'],
      },
      ...prev,
    ]);
    setChallengeTitle('');
  };

  const candidates = [
    {
      name: profile.fullName,
      college: profile.college,
      branch: profile.branchId,
      readiness: skillAnalysis.readinessScore,
      verifiedSkills: profile.claimedSkills.slice(0, 3),
    },
    {
      name: 'Rohan Deshmukh (Simulated)',
      college: 'COEP Technological University',
      branch: 'CSE',
      readiness: 82,
      verifiedSkills: ['Python', 'ML Evaluation', 'Docker'],
    },
  ];

  return (
    <AppShell
      title="Industry Talent & Benchmark Portal"
      headerRight={
        <span className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
          Simulated Demo Data
        </span>
      }
    >
      <div className="p-4 rounded-md bg-cyan-tint/60 border border-cyan-accent/30 flex items-center gap-2.5">
        <span className="material-symbols-outlined text-on-cyan-tint text-[20px]" aria-hidden="true">info</span>
        <p className="font-body text-body-sm text-light-on-surface">
          <strong>Demonstration Mode:</strong> Candidate discovery and challenge publishing are simulated for demonstration. No real company partnerships are implied.
        </p>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleCreateRole}
          className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4"
        >
          <h2 className="font-title text-title-lg text-light-on-surface">Create Job-Role Competency Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g., Robotics Firmware Lead"
              className="sm:col-span-2 rounded-DEFAULT border border-light-outline-variant px-3.5 py-2 font-body text-body-md"
            />
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value as BranchId)}
              className="rounded-DEFAULT border border-light-outline-variant px-3 py-2 font-body text-body-md"
            >
              {(['EEE', 'CSE', 'Aerospace', 'Mechanical', 'Civil'] as BranchId[]).map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="self-start px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            Publish Role Benchmark
          </button>
          {customRoles.length > 0 && (
            <p className="font-body text-body-sm text-success">
              {customRoles.length} custom role(s) added—now selectable in Career Domain Explorer.
            </p>
          )}
        </form>

        <form
          onSubmit={handlePublishChallenge}
          className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4"
        >
          <h2 className="font-title text-title-lg text-light-on-surface">Publish Practical Challenge</h2>
          <input
            type="text"
            value={challengeTitle}
            onChange={(e) => setChallengeTitle(e.target.value)}
            placeholder="e.g., Optimize DMA Ring Buffer Latency"
            className="rounded-DEFAULT border border-light-outline-variant px-3.5 py-2 font-body text-body-md"
          />
          <button
            type="submit"
            className="self-start px-4 py-2 rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:bg-light-primary-container"
          >
            Publish Challenge
          </button>
          <div className="flex flex-col gap-2 pt-2">
            {challenges.map((ch) => (
              <div key={ch.id} className="p-3 rounded-md bg-light-surface border border-light-outline-variant/50">
                <p className="font-label text-label-md text-light-on-surface">{ch.title}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{ch.company}</p>
              </div>
            ))}
          </div>
        </form>
      </section>

      <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-light-on-surface">Verified Candidate Matching</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((cand) => (
            <div key={cand.name} className="p-4 rounded-md bg-light-surface border border-light-outline-variant/60 flex items-center justify-between gap-4">
              <div>
                <p className="font-title text-title-md text-light-on-surface">{cand.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {cand.college} · {cand.branch}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {cand.verifiedSkills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <span className="font-mono text-headline-sm text-cyan-accent tabular-nums">{cand.readiness}%</span>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
};
