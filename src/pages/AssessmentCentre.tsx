import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { ASSESSMENT_MODULES, QUESTION_BANK } from '../data/questions';
import { gradeAssessment } from '../utils/engines';
import type { AssessmentAttempt, AssessmentModule } from '../types';

export const AssessmentCentre: React.FC = () => {
  const { profile, activeRole, attempts, addAttempt } = useApp();
  const [filter, setFilter] = useState<'ALL' | 'COMPLETED' | 'PENDING'>('ALL');
  const [activeModule, setActiveModule] = useState<AssessmentModule | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [lastResult, setLastResult] = useState<AssessmentAttempt | null>(null);

  const completedModuleIds = useMemo(() => new Set(attempts.map((a) => a.moduleId)), [attempts]);

  const filteredModules = ASSESSMENT_MODULES.filter((m) => {
    if (filter === 'COMPLETED') return completedModuleIds.has(m.id);
    if (filter === 'PENDING') return !completedModuleIds.has(m.id);
    return true;
  });

  const activeQuestions = useMemo(() => {
    if (!activeModule) return [];
    const moduleQs = QUESTION_BANK.filter((q) => q.moduleId === activeModule.id);
    if (activeModule.id === 'mod-domain-tech') {
      const domainQs = moduleQs.filter((q) => q.domainId && profile.selectedDomainIds.includes(q.domainId));
      return domainQs.length > 0 ? domainQs : moduleQs.slice(0, 5);
    }
    return moduleQs;
  }, [activeModule, profile.selectedDomainIds]);

  useEffect(() => {
    if (!activeModule || lastResult) return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [activeModule, secondsLeft, lastResult]);

  const startModule = (mod: AssessmentModule) => {
    setActiveModule(mod);
    setCurrentIdx(0);
    setResponses({});
    setLastResult(null);
    setSecondsLeft(mod.durationMin * 60);
  };

  const submitAssessment = () => {
    if (!activeModule) return;
    const graded = gradeAssessment(activeQuestions, responses);
    const attempt: AssessmentAttempt = {
      id: `att-${Date.now()}`,
      moduleId: activeModule.id,
      moduleTitle: activeModule.title,
      roleId: activeRole.id,
      scorePct: graded.scorePct,
      correctCount: graded.correctCount,
      totalQuestions: activeQuestions.length,
      durationUsedSec: activeModule.durationMin * 60 - secondsLeft,
      completedAt: new Date().toISOString(),
      responses,
      competencyScores: graded.competencyScores,
    };
    addAttempt(attempt);
    setLastResult(attempt);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQuestion = activeQuestions[currentIdx];

  return (
    <AppShell
      title="Assessment Centre"
      headerRight={
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {completedModuleIds.size} of {ASSESSMENT_MODULES.length} Modules Completed
        </span>
      }
    >
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Diagnostic & Role Readiness Modules</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Calibrated for {profile.branchId} · {activeRole.title}.
          </p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant/50">
          {(['ALL', 'COMPLETED', 'PENDING'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors ${
                filter === tab
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {tab === 'ALL'
                ? `All (${ASSESSMENT_MODULES.length})`
                : tab === 'COMPLETED'
                  ? `Completed (${completedModuleIds.size})`
                  : `Pending (${ASSESSMENT_MODULES.length - completedModuleIds.size})`}
            </button>
          ))}
        </div>
      </div>

      {/* Module Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {filteredModules.map((mod) => {
          const latestAttempt = attempts.find((a) => a.moduleId === mod.id);
          const isMock = mod.id === 'mod-ai-mock';
          return (
            <article
              key={mod.id}
              className={`bg-light-surface-container-lowest rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4 ${
                activeModule?.id === mod.id
                  ? 'border-2 border-light-secondary'
                  : 'border border-light-outline-variant/60'
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  {latestAttempt ? (
                    <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      Completed · {latestAttempt.scorePct}%
                    </span>
                  ) : isMock ? (
                    <span className="px-2.5 py-1 rounded-full bg-cyan-tint text-on-cyan-tint font-label text-label-sm">
                      Ready
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                      Not Started
                    </span>
                  )}
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{mod.durationMin} min</span>
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">{mod.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{mod.description}</p>
              </div>
              <footer className="pt-3 border-t border-light-outline-variant/40 flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">Difficulty: {mod.difficulty}</span>
                {isMock ? (
                  <Link
                    to="/mock-interview"
                    className="px-4 py-2 rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    Launch AI
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => startModule(mod)}
                    className={`px-4 py-2 rounded-DEFAULT font-label text-label-md transition-colors ${
                      latestAttempt
                        ? 'border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                    }`}
                  >
                    {latestAttempt ? 'Retake' : 'Start Test'}
                  </button>
                )}
              </footer>
            </article>
          );
        })}
      </section>

      {/* Active Assessment Runner */}
      {activeModule && (
        <section
          aria-label="Assessment taking interface"
          className="bg-light-surface-container-lowest rounded-lg border-2 border-light-secondary p-6 shadow-sm flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant/50">
            <div>
              <span className="font-label text-label-sm text-cyan-accent">
                ACTIVE MODULE · {activeModule.title.toUpperCase()} · {activeRole.title.toUpperCase()}
              </span>
              <h2 className="font-headline text-headline-md text-light-primary mt-0.5">
                {lastResult
                  ? `Assessment Submitted — Score: ${lastResult.scorePct}% (${lastResult.correctCount}/${lastResult.totalQuestions})`
                  : `${activeModule.title} — Question ${currentIdx + 1} of ${activeQuestions.length}`}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              {!lastResult && (
                <div className="px-3.5 py-1.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant/60 font-mono text-mono-md text-light-primary tabular-nums">
                  {formatTime(secondsLeft)} remaining
                </div>
              )}
              {!lastResult ? (
                <button
                  type="button"
                  onClick={submitAssessment}
                  className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                >
                  Submit Assessment
                </button>
              ) : (
                <Link
                  to="/skill-gap"
                  className="px-4 py-2 rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:bg-light-primary-container transition-colors"
                >
                  View Updated Skill Gap
                </Link>
              )}
            </div>
          </div>

          {!lastResult && currentQuestion ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 flex flex-col gap-4">
                <p className="font-body text-body-lg text-light-on-surface">{currentQuestion.prompt}</p>
                <div className="flex flex-col gap-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const checked = responses[currentQuestion.id] === idx;
                    return (
                      <label
                        key={opt}
                        className={`p-3.5 rounded-md flex items-center gap-3 cursor-pointer transition-colors ${
                          checked
                            ? 'border-2 border-light-secondary bg-light-surface-container-low/50'
                            : 'border border-light-outline-variant/70 bg-light-surface hover:border-light-secondary'
                        }`}
                      >
                        <input
                          type="radio"
                          name={currentQuestion.id}
                          checked={checked}
                          onChange={() => setResponses((prev) => ({ ...prev, [currentQuestion.id]: idx }))}
                          className="text-light-secondary focus:ring-light-secondary"
                        />
                        <span className="font-body text-body-md text-light-on-surface">{opt}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant font-label text-label-md disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentIdx >= activeQuestions.length - 1}
                    onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
                    className="px-4 py-2 rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md disabled:opacity-50"
                  >
                    Next Question
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 p-4 rounded-md bg-light-surface border border-light-outline-variant/60 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <span className="font-label text-label-md text-light-on-surface">Question Navigator</span>
                  <span className="font-mono text-mono-sm text-cyan-accent tabular-nums">
                    {Math.round((Object.keys(responses).length / Math.max(1, activeQuestions.length)) * 100)}% answered
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {activeQuestions.map((q, idx) => {
                    const answered = responses[q.id] !== undefined;
                    const current = idx === currentIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-8 rounded-sm font-mono text-mono-sm flex items-center justify-center ${
                          current
                            ? 'bg-light-secondary text-light-on-secondary'
                            : answered
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Detailed explanations and competency impact unlock immediately after submission.
                </p>
              </div>
            </div>
          ) : (
            lastResult && (
              <div className="flex flex-col gap-3">
                {activeQuestions.map((q, idx) => {
                  const chosen = lastResult.responses[q.id];
                  const correct = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-md border ${
                        correct ? 'border-success/30 bg-success-container/30' : 'border-warning/30 bg-warning-container/30'
                      }`}
                    >
                      <p className="font-label text-label-md text-light-on-surface">
                        Q{idx + 1}: {q.prompt}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </section>
      )}
    </AppShell>
  );
};
