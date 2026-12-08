import React from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const StudentDashboard: React.FC = () => {
  const { profile, activeRole, skillAnalysis, attempts, recommendedCourses, roadmapMilestones } = useApp();

  const completedMilestones = roadmapMilestones.filter((m) => m.status === 'COMPLETED').length;
  const roadmapPct = Math.round((completedMilestones / Math.max(1, roadmapMilestones.length)) * 100);
  const nextMilestone = roadmapMilestones.find((m) => m.status !== 'COMPLETED');
  const firstName = profile.fullName.split(' ')[0];

  const ringRadius = 50;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - skillAnalysis.readinessScore / 100);

  return (
    <AppShell
      title="Student Dashboard"
      headerRight={
        <>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-label-md text-light-primary">
            Goal: {activeRole.title}
          </span>
          <Link
            to="/assessments"
            className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            Take Assessment
          </Link>
        </>
      }
    >
      {/* Hero + Readiness Ring */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="font-label text-label-md text-cyan-accent mb-1">
                {profile.college.toUpperCase()} · {profile.branchId} · SEM {profile.semester}
              </p>
              <h2 className="font-headline text-headline-lg text-light-primary">Welcome back, {firstName}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Your current readiness for <span className="font-semibold text-light-primary">{activeRole.title}</span> is{' '}
                <span className="font-mono font-semibold text-light-primary tabular-nums">{skillAnalysis.readinessScore}%</span>{' '}
                against the 88% industry benchmark.
              </p>
            </div>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md shrink-0 hover:bg-light-primary-container transition-colors"
            >
              <span>Resume Roadmap</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant/50">
            <div className="p-3.5 rounded-md bg-light-surface border border-light-outline-variant/50">
              <p className="font-body text-body-sm text-light-on-surface-variant">Roadmap Progress</p>
              <p className="font-mono text-headline-sm text-light-primary tabular-nums mt-0.5">
                {roadmapPct}%{' '}
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  ({completedMilestones}/{roadmapMilestones.length} tasks)
                </span>
              </p>
            </div>
            <div className="p-3.5 rounded-md bg-light-surface border border-light-outline-variant/50">
              <p className="font-body text-body-sm text-light-on-surface-variant">Assessments Completed</p>
              <p className="font-mono text-headline-sm text-light-secondary tabular-nums mt-0.5">{attempts.length} / 8</p>
            </div>
            <div className="p-3.5 rounded-md bg-light-surface border border-light-outline-variant/50">
              <p className="font-body text-body-sm text-light-on-surface-variant">Next Milestone</p>
              <p className="font-title text-title-md text-light-on-surface mt-0.5 truncate">
                {nextMilestone ? nextMilestone.title : 'All milestones complete'}
              </p>
            </div>
          </div>
        </div>

        {/* Readiness Ring */}
        <div className="lg:col-span-4 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col items-center justify-center text-center gap-3">
          <p className="font-title text-title-md text-light-on-surface">Industry Readiness Score</p>
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r={ringRadius} fill="none" stroke="#E5EEFF" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r={ringRadius}
                fill="none"
                stroke="#07809E"
                strokeWidth="10"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-headline-lg text-light-primary tabular-nums">{skillAnalysis.readinessScore}%</span>
              <span className="font-label text-label-sm text-success">Verified Model</span>
            </div>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Evidence-weighted benchmark for {profile.branchId}
          </p>
        </div>
      </section>

      {/* Competency Overview + Strengths/Weaknesses */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-lg text-light-on-surface">Skill Competency Overview</h3>
            <Link to="/skill-gap" className="font-label text-label-md text-light-secondary hover:underline">
              Full Gap Analysis
            </Link>
          </div>
          <div className="flex flex-col gap-4">
            {skillAnalysis.gaps.slice(0, 4).map((g) => (
              <div key={g.competencyId}>
                <div className="flex justify-between mb-1.5">
                  <span className="font-label text-label-md text-light-on-surface">{g.name}</span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      g.gap > 15 ? 'text-warning' : 'text-light-primary'
                    }`}
                  >
                    {g.currentScore} / {g.targetScore}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full ${g.gap > 15 ? 'bg-warning' : 'bg-light-primary'}`}
                    style={{ width: `${g.currentScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-5">
          <h3 className="font-title text-title-lg text-light-on-surface">Strengths & Improvement Areas</h3>
          <div className="flex flex-col gap-3">
            <div className="p-3.5 rounded-md bg-success-container/50 border border-success/20">
              <p className="font-label text-label-md text-on-success-container">Top Strengths</p>
              <p className="font-body text-body-sm text-light-on-surface mt-1">
                {skillAnalysis.strengths.length > 0
                  ? skillAnalysis.strengths.map((s) => `${s.name} (${s.currentScore}%)`).join(', ')
                  : 'Complete domain assessments to verify your top strengths.'}
              </p>
            </div>
            <div className="p-3.5 rounded-md bg-warning-container/60 border border-warning/20">
              <p className="font-label text-label-md text-on-warning-container">Priority Improvement Areas</p>
              <p className="font-body text-body-sm text-light-on-surface mt-1">
                {skillAnalysis.weaknesses.length > 0
                  ? skillAnalysis.weaknesses
                      .slice(0, 2)
                      .map((w) => `${w.name} (-${w.gap} pts)`)
                      .join(', ')
                  : 'All role benchmarks currently met.'}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-light-outline-variant/50 flex flex-col gap-2">
            <p className="font-label text-label-md text-light-on-surface">Recommended Next Actions</p>
            <Link
              to="/mock-interview"
              className="flex items-center justify-between p-2.5 rounded-DEFAULT bg-light-surface hover:bg-light-surface-container-low transition-colors"
            >
              <span className="font-body text-body-md text-light-primary">Run AI Mock Interview ({activeRole.title})</span>
              <span className="material-symbols-outlined text-light-secondary text-[18px]" aria-hidden="true">arrow_forward</span>
            </Link>
            <Link
              to="/courses"
              className="flex items-center justify-between p-2.5 rounded-DEFAULT bg-light-surface hover:bg-light-surface-container-low transition-colors"
            >
              <span className="font-body text-body-md text-light-primary">
                Explore {recommendedCourses[0]?.title ?? 'Recommended Courses'}
              </span>
              <span className="material-symbols-outlined text-light-secondary text-[18px]" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom 3-Col Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
          <h3 className="font-title text-title-lg text-light-on-surface">Recent Assessment History</h3>
          <div className="flex flex-col gap-3">
            {attempts.slice(0, 3).map((att) => (
              <div key={att.id} className="flex items-center justify-between py-2 border-b border-light-outline-variant/40 last:border-0">
                <div>
                  <p className="font-label text-label-md text-light-on-surface">{att.moduleTitle}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {new Date(att.completedAt).toLocaleDateString()} · {Math.max(1, Math.round(att.durationUsedSec / 60))} min
                  </p>
                </div>
                <span className="font-mono text-mono-md text-success tabular-nums">{att.scorePct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-lg text-light-on-surface">Recommended Courses</h3>
            <Link to="/courses" className="font-label text-label-md text-light-secondary hover:underline">
              All
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {recommendedCourses.slice(0, 2).map((c) => (
              <div key={c.id} className="p-3 rounded-md bg-light-surface border border-light-outline-variant/50">
                <p className="font-label text-label-md text-light-primary">{c.title}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  {c.provider} · {c.durationHours} hrs · {c.progress.progressPct}% complete
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-lg text-light-on-surface">Upcoming Milestones</h3>
            <Link to="/roadmap" className="font-label text-label-md text-light-secondary hover:underline">
              Roadmap
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {roadmapMilestones
              .filter((m) => m.status !== 'COMPLETED')
              .slice(0, 3)
              .map((m) => (
                <div key={m.id} className="flex items-start gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-accent mt-1.5 shrink-0" />
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">{m.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {m.estimatedDuration} · Phase {m.phaseNumber}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
};
