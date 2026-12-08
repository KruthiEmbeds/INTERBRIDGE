import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { callGemini } from '../lib/gemini';

const PHASE_META: Record<1 | 2 | 3 | 4 | 5, { title: string; subtitle: string; weeks: string }> = {
  1: { title: 'Phase 1: Foundation Development', subtitle: 'Prerequisite concepts, foundation courses, and baseline diagnostics', weeks: 'Weeks 1–2' },
  2: { title: 'Phase 2: Technical Skill Development', subtitle: 'Domain-specific courses, technical assessments, and skill exercises', weeks: 'Weeks 3–5' },
  3: { title: 'Phase 3: Practical Experience', subtitle: 'Hands-on assignments, industry-relevant projects, and simulation challenges', weeks: 'Weeks 6–7' },
  4: { title: 'Phase 4: Competency Validation', subtitle: 'Reassessment, project evaluation, and verified competency evidence', weeks: 'Weeks 8–9' },
  5: { title: 'Phase 5: Industry Preparation', subtitle: 'Mock technical interviews, HR preparation, and portfolio readiness', weeks: 'Week 10' },
};

export const PersonalCareerRoadmap: React.FC = () => {
  const { profile, activeRole, roadmapMilestones, toggleMilestoneStatus, skillAnalysis } = useApp();
  const [aiSummary, setAiSummary] = useState<string>('');
  const [phaseFocus, setPhaseFocus] = useState<string[]>([]);
  const [aiMode, setAiMode] = useState<'gemini' | 'fallback'>('fallback');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const fetchRoadmapGuidance = useCallback(async () => {
    setLoadingAi(true);
    setAiError(null);
    try {
      const res = await callGemini<{ summary?: string; phaseFocus?: string[] }>('roadmap_generate', {
        studentName: profile.fullName,
        branch: profile.branchId,
        semester: profile.semester,
        roleTitle: activeRole.title,
        overallReadiness: skillAnalysis.readinessScore,
        weakSkills: skillAnalysis.weaknesses.map((w) => w.name),
        completedMilestones: roadmapMilestones.filter((m) => m.status === 'COMPLETED').length,
        totalMilestones: roadmapMilestones.length,
      });
      setAiMode(res.mode);
      setAiSummary(res.data.summary ?? '');
      setPhaseFocus(Array.isArray(res.data.phaseFocus) ? res.data.phaseFocus : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI roadmap guidance.');
    } finally {
      setLoadingAi(false);
    }
  }, [profile, activeRole, skillAnalysis, roadmapMilestones]);

  useEffect(() => {
    void fetchRoadmapGuidance();
  }, [activeRole.id]);

  const completedCount = roadmapMilestones.filter((m) => m.status === 'COMPLETED').length;
  const overallPct = Math.round((completedCount / Math.max(1, roadmapMilestones.length)) * 100);

  return (
    <AppShell
      title="Personal Career Roadmap"
      headerRight={
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          Est. Completion: 10 Weeks
        </span>
      }
    >
      {/* Overall Progress */}
      <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-md text-light-primary">Path to {activeRole.title}</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {completedCount} of {roadmapMilestones.length} milestones completed across 5 structured learning phases.
          </p>
        </div>
        <div className="w-full md:w-72 flex flex-col gap-1.5">
          <div className="flex justify-between">
            <span className="font-label text-label-md text-light-on-surface">Overall Progress</span>
            <span className="font-mono text-mono-md text-cyan-accent tabular-nums">{overallPct}%</span>
          </div>
          <div className="h-3 rounded-full bg-light-surface-container overflow-hidden">
            <div className="h-full bg-cyan-accent rounded-full transition-all" style={{ width: `${overallPct}%` }} />
          </div>
        </div>
      </section>

      {/* AI Roadmap Guidance */}
      <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-5 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="font-title text-title-md text-light-on-surface">AI Roadmap Strategy</h3>
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                aiMode === 'gemini'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {aiMode === 'gemini' ? 'Gemini AI' : 'Demo Fallback'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void fetchRoadmapGuidance()}
            disabled={loadingAi}
            className="px-3 py-1.5 rounded-md border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container disabled:opacity-50"
          >
            {loadingAi ? 'Generating...' : 'Refresh AI Plan'}
          </button>
        </div>

        {aiError ? (
          <div className="flex items-center justify-between gap-3 p-3 rounded-md bg-error-container/40 text-light-on-surface font-body text-body-sm">
            <span>{aiError}</span>
            <button
              type="button"
              onClick={() => void fetchRoadmapGuidance()}
              className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              Retry
            </button>
          </div>
        ) : loadingAi ? (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Generating personalized 5-phase guidance for {activeRole.title}...
          </p>
        ) : (
          <>
            {aiSummary && <p className="font-body text-body-md text-light-on-surface">{aiSummary}</p>}
            {phaseFocus.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2 pt-1">
                {phaseFocus.map((tip, idx) => (
                  <div key={idx} className="p-2.5 rounded-md bg-light-surface-container text-light-on-surface-variant font-body text-body-xs">
                    {tip}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* 5 Phases */}
      <section className="flex flex-col gap-6">
        {([1, 2, 3, 4, 5] as const).map((phaseNum) => {
          const items = roadmapMilestones.filter((m) => m.phaseNumber === phaseNum);
          const phaseDone = items.length > 0 && items.every((m) => m.status === 'COMPLETED');
          const phaseActive = items.some((m) => m.status === 'IN_PROGRESS');
          const meta = PHASE_META[phaseNum];

          return (
            <div
              key={phaseNum}
              className={`bg-light-surface-container-lowest rounded-lg p-6 shadow-sm flex flex-col gap-4 ${
                phaseActive ? 'border-2 border-light-secondary' : 'border border-light-outline-variant/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-mono-sm ${
                      phaseDone
                        ? 'bg-success-container text-on-success-container'
                        : phaseActive
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {phaseDone ? '✓' : phaseNum}
                  </span>
                  <div>
                    <h3 className="font-title text-title-lg text-light-on-surface">{meta.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {meta.subtitle} · {meta.weeks}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full font-label text-label-sm ${
                    phaseDone
                      ? 'bg-success-container text-on-success-container'
                      : phaseActive
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  {phaseDone ? 'Completed' : phaseActive ? 'In Progress' : 'Upcoming'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {items.map((ms) => {
                  const statusLabel =
                    ms.status === 'COMPLETED'
                      ? 'Completed'
                      : ms.status === 'IN_PROGRESS'
                        ? 'In Progress'
                        : 'Not Started';
                  return (
                  <button
                    key={ms.id}
                    type="button"
                    aria-label={`${ms.title} (${statusLabel}). Click to update status.`}
                    onClick={() => toggleMilestoneStatus(ms.id, ms.status)}
                    className={`text-left p-4 rounded-md border transition-colors flex flex-col justify-between gap-2 ${
                      ms.status === 'COMPLETED'
                        ? 'bg-success-container/25 border-success/30'
                        : ms.status === 'IN_PROGRESS'
                          ? 'bg-light-surface-container-low/50 border-light-secondary/40'
                          : 'bg-light-surface border-light-outline-variant/50 hover:border-light-secondary'
                    }`}
                  >
                    <div>
                      <span
                        className={`font-label text-label-sm ${
                          ms.status === 'COMPLETED'
                            ? 'text-success'
                            : ms.status === 'IN_PROGRESS'
                              ? 'text-warning'
                              : 'text-light-on-surface-variant'
                        }`}
                      >
                        {statusLabel} · {ms.estimatedDuration}
                      </span>
                      <p className="font-title text-title-md text-light-on-surface mt-1">{ms.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                        Resource: {ms.resourceName}
                      </p>
                    </div>
                    <span className="font-label text-label-sm text-light-secondary">Click to cycle status →</span>
                  </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      <div className="flex justify-end">
        <Link
          to="/assessments"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
        >
          <span>Validate Improvement via Reassessment</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
        </Link>
      </div>
    </AppShell>
  );
};
