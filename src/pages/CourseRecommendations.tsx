import React, { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { callGemini } from '../lib/gemini';
import type { CourseStatus } from '../types';

const CATEGORIES = [
  'Recommended for Skill Gaps',
  'Foundation Courses',
  'Advanced Courses',
  'Practical Resources',
  'Certification Pathways',
] as const;

export const CourseRecommendations: React.FC = () => {
  const { profile, activeRole, recommendedCourses, updateCourseProgress, skillAnalysis } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('Recommended for Skill Gaps');
  const [aiRationale, setAiRationale] = useState<string>('');
  const [aiStudyTip, setAiStudyTip] = useState<string>('');
  const [aiMode, setAiMode] = useState<'gemini' | 'fallback'>('fallback');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const fetchCourseGuidance = useCallback(async () => {
    setLoadingAi(true);
    setAiError(null);
    try {
      const res = await callGemini<{ rationale?: string; studyTip?: string }>('course_recommend', {
        branch: profile.branchId,
        domain: activeRole.domainIds[0] ?? activeRole.subtitle,
        roleTitle: activeRole.title,
        overallReadiness: skillAnalysis.readinessScore,
        weakSkills: skillAnalysis.weaknesses.map((w) => `${w.name} (${w.currentScore}%/${w.targetScore}%)`),
        matchedCourses: recommendedCourses.slice(0, 5).map((c) => `${c.title} (${c.provider}, ${c.level})`),
      });
      setAiMode(res.mode);
      setAiRationale(res.data.rationale ?? '');
      setAiStudyTip(res.data.studyTip ?? '');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to load AI course advice.');
    } finally {
      setLoadingAi(false);
    }
  }, [profile.branchId, activeRole, skillAnalysis, recommendedCourses]);

  useEffect(() => {
    void fetchCourseGuidance();
  }, [activeRole.id]);

  const filtered =
    selectedCategory === 'Recommended for Skill Gaps'
      ? recommendedCourses
      : recommendedCourses.filter((c) => c.category === selectedCategory);

  const cycleProgress = (courseId: string, currentStatus: CourseStatus) => {
    if (currentStatus === 'NOT_STARTED') updateCourseProgress(courseId, 'IN_PROGRESS', 25);
    else if (currentStatus === 'IN_PROGRESS') updateCourseProgress(courseId, 'COMPLETED', 100);
    else updateCourseProgress(courseId, 'NOT_STARTED', 0);
  };

  return (
    <AppShell
      title="Course Recommendations"
      headerRight={
        <span className="px-3 py-1 rounded-full bg-cyan-tint text-on-cyan-tint font-label text-label-md">
          Matched to {skillAnalysis.weaknesses.length} Skill Gaps
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Curated Learning Path</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Ranked by impact on your {activeRole.title} skill gaps, with verified provider links and certification pathways.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-5 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="font-title text-title-md text-light-on-surface">AI Learning Advisor</h3>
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
            onClick={() => void fetchCourseGuidance()}
            disabled={loadingAi}
            className="px-3 py-1.5 rounded-md border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container disabled:opacity-50"
          >
            {loadingAi ? 'Analyzing...' : 'Refresh AI Advice'}
          </button>
        </div>

        {aiError ? (
          <div className="flex items-center justify-between gap-3 p-3 rounded-md bg-error-container/40 text-light-on-surface font-body text-body-sm">
            <span>{aiError}</span>
            <button
              type="button"
              onClick={() => void fetchCourseGuidance()}
              className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              Retry
            </button>
          </div>
        ) : loadingAi ? (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Analyzing your {profile.branchId} profile and {activeRole.title} skill gaps...
          </p>
        ) : (
          <>
            {aiRationale && <p className="font-body text-body-md text-light-on-surface">{aiRationale}</p>}
            {aiStudyTip && (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                <strong className="text-light-on-surface">Study Tip:</strong> {aiStudyTip}
              </p>
            )}
          </>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {filtered.map((course) => {
          const { status, progressPct } = course.progress;
          return (
            <article
              key={course.id}
              className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                      status === 'COMPLETED'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-cyan-tint text-on-cyan-tint'
                    }`}
                  >
                    {course.impactLabel}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                      course.isFree
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-primary'
                    }`}
                  >
                    {course.priceLabel}
                  </span>
                </div>

                <h3 className="font-title text-title-lg text-light-on-surface">{course.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Provider: <strong className="text-light-on-surface">{course.provider}</strong> · {course.level} ·{' '}
                  {course.durationHours} hrs
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {course.skillsCovered.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-0.5 rounded-full bg-light-surface border border-light-outline-variant/60 font-label text-label-sm text-light-on-surface"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant/40">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Status: {status.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">{progressPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ${status === 'COMPLETED' ? 'bg-success' : 'bg-cyan-accent'}`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cycleProgress(course.id, status)}
                    className="flex-1 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    {status === 'NOT_STARTED'
                      ? 'Start Course'
                      : status === 'IN_PROGRESS'
                        ? 'Mark Completed'
                        : 'Reset Progress'}
                  </button>
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-DEFAULT border border-light-outline-variant text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors"
                  >
                    <span>Open</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
};
