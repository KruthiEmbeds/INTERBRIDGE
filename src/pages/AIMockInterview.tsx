import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { callGemini } from '../lib/gemini';
import type { InterviewFeedback, InterviewTurn } from '../types';

interface GeneratedQuestion {
  question: string;
  topicTag: string;
  difficulty: string;
}

export const AIMockInterview: React.FC = () => {
  const { profile, activeRole, skillAnalysis } = useApp();
  const projectTitle = profile.projects[0]?.title ?? 'your engineering capstone project';

  const [turns, setTurns] = useState<InterviewTurn[]>([
    {
      id: 't-1',
      speaker: 'AI',
      topicTag: `Question 1 · ${activeRole.title} Core`,
      content: `In ${projectTitle}, what key architectural trade-offs did you make to meet reliability and performance constraints?`,
      timestamp: '00:00',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<'gemini' | 'fallback' | null>(null);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [feedback, setFeedback] = useState<InterviewFeedback>({
    overallScore: 78,
    technicalAccuracy: 80,
    clarityStructure: 78,
    edgeCaseDepth: 74,
    strengthNote: 'Ready for your first response.',
    improvementNote: 'Reference concrete metrics, constraints, and failure modes.',
  });

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const studentTurn: InterviewTurn = {
      id: `t-${Date.now()}`,
      speaker: 'STUDENT',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
    };

    setTurns((prev) => [...prev, studentTurn]);
    setInput('');
    setLoading(true);
    setAiError(null);

    try {
      const json = await callGemini<{
        nextQuestion?: string;
        topicTag?: string;
        feedback?: InterviewFeedback;
      }>('mock_interview', {
        branch: profile.branchId,
        roleTitle: activeRole.title,
        domain: activeRole.subtitle,
        projectTitle,
        overallReadiness: skillAnalysis.readinessScore,
        weakSkills: skillAnalysis.weaknesses.map((w) => w.name),
        turnCount: turns.filter((t) => t.speaker === 'AI').length,
        lastAnswer: trimmed,
      });
      setAiMode(json.mode ?? 'fallback');
      if (json.data?.feedback) {
        setFeedback(json.data.feedback);
      }
      const aiTurn: InterviewTurn = {
        id: `t-${Date.now() + 1}`,
        speaker: 'AI',
        topicTag: json.data?.topicTag ?? 'Follow-Up Question',
        content: json.data?.nextQuestion ?? 'Thank you. Let us proceed to the next scenario.',
        timestamp: new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
      };
      setTurns((prev) => [...prev, aiTurn]);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI interviewer.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    setLoadingQuestions(true);
    setAiError(null);
    try {
      const json = await callGemini<{ questions?: GeneratedQuestion[] }>('interview_questions', {
        branch: profile.branchId,
        domain: activeRole.subtitle,
        roleTitle: activeRole.title,
        weakSkills: skillAnalysis.weaknesses.map((w) => w.name),
      });
      setAiMode(json.mode ?? 'fallback');
      setGeneratedQuestions(Array.isArray(json.data?.questions) ? json.data.questions : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate domain questions.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const selectGeneratedQuestion = (q: GeneratedQuestion) => {
    setTurns((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        speaker: 'AI',
        topicTag: `${q.topicTag} · ${q.difficulty}`,
        content: q.question,
        timestamp: new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
      },
    ]);
  };

  const handleVoiceInput = () => {
    const SpeechRec = (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
      .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setInput((prev) => prev || 'Voice recognition is not supported in this browser; please type your response.');
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      start: () => void;
    };
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.start();
  };

  const questionCount = turns.filter((t) => t.speaker === 'AI').length;
  const progressPct = Math.min(100, questionCount * 20);

  return (
    <AppShell
      title="AI Mock Interview"
      headerRight={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleGenerateQuestions()}
            disabled={loadingQuestions}
            className="px-2.5 py-1 rounded-md border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container disabled:opacity-50"
          >
            {loadingQuestions ? 'Generating...' : 'Domain Questions'}
          </button>
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-tint text-on-cyan-tint font-label text-label-sm">
            {aiMode === 'gemini' ? 'Gemini AI Active' : aiMode === 'fallback' ? 'Fallback Coach Mode' : 'Live Session'}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Question {Math.min(5, questionCount)} of 5
          </span>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interview Thread */}
        <section className="lg:col-span-8 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 shadow-sm flex flex-col">
          <div className="p-5 border-b border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-4 bg-light-surface-container-low/40 rounded-t-lg">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">smart_toy</span>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">AI Principal Systems Interviewer</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Target Role: <strong className="text-light-primary">{activeRole.title}</strong>
                </p>
              </div>
            </div>
            <div className="w-36 flex flex-col gap-1">
              <div className="flex justify-between font-label text-label-sm text-light-on-surface-variant">
                <span>Progress</span>
                <span className="font-mono tabular-nums">{progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div className="h-full bg-cyan-accent rounded-full transition-all" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          </div>

          <div className="p-6 flex flex-col gap-5 max-h-[460px] overflow-y-auto">
            {turns.map((turn) =>
              turn.speaker === 'AI' ? (
                <div key={turn.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0 mt-1">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">smart_toy</span>
                  </div>
                  <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant/60 max-w-2xl">
                    {turn.topicTag && <p className="font-label text-label-sm text-light-secondary mb-1">{turn.topicTag}</p>}
                    <p className="font-body text-body-md text-light-on-surface">{turn.content}</p>
                  </div>
                </div>
              ) : (
                <div key={turn.id} className="flex items-start justify-end gap-3">
                  <div className="p-4 rounded-lg bg-light-primary text-light-on-primary max-w-2xl">
                    <p className="font-label text-label-sm text-light-inverse-primary mb-1">Your Response</p>
                    <p className="font-body text-body-md">{turn.content}</p>
                  </div>
                </div>
              )
            )}
          </div>

          <div className="p-5 border-t border-light-outline-variant/50 flex flex-col gap-3">
            <textarea
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your technical answer or use voice input..."
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface p-3.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleVoiceInput}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">mic</span>
                <span>Voice Input</span>
              </button>
              <button
                type="button"
                disabled={loading || !input.trim()}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors disabled:opacity-50"
              >
                <span>{loading ? 'Evaluating...' : 'Submit Response'}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">send</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right: Performance Summary */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-light-on-surface">Performance Summary</h2>
              <span className="font-mono text-headline-sm text-cyan-accent tabular-nums">{feedback.overallScore}%</span>
            </div>
            {[
              ['Technical Accuracy', feedback.technicalAccuracy, 'bg-light-primary'],
              ['Clarity & Structure', feedback.clarityStructure, 'bg-light-secondary'],
              ['Edge-Case Depth', feedback.edgeCaseDepth, 'bg-cyan-accent'],
            ].map(([label, score, color]) => (
              <div key={String(label)}>
                <div className="flex justify-between mb-1">
                  <span className="font-label text-label-sm text-light-on-surface">{label}</span>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">{score}%</span>
                </div>
                <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                  <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${score}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-3">
            <h3 className="font-title text-title-md text-light-on-surface">Live AI Coach Feedback</h3>
            <div className="p-3.5 rounded-md bg-success-container/50 border border-success/20">
              <p className="font-label text-label-sm text-on-success-container">Strength Noted</p>
              <p className="font-body text-body-sm text-light-on-surface mt-0.5">{feedback.strengthNote}</p>
            </div>
            <div className="p-3.5 rounded-md bg-warning-container/50 border border-warning/20">
              <p className="font-label text-label-sm text-on-warning-container">Suggested Improvement</p>
              <p className="font-body text-body-sm text-light-on-surface mt-0.5">{feedback.improvementNote}</p>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
};
