import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { callGemini } from '../lib/gemini';

export const SkillGapAnalysis: React.FC = () => {
  const { profile, activeRole, skillAnalysis } = useApp();
  const [aiExplanation, setAiExplanation] = useState<{
    skill: string;
    explanation: string;
    prerequisites: string[];
    priorityAction: string;
    mode: string;
  } | null>(null);
  const [loadingExplain, setLoadingExplain] = useState(false);

  const radarData = skillAnalysis.gaps.map((g) => ({
    subject: g.name.split(' ').slice(0, 2).join(' '),
    Current: g.currentScore,
    Target: g.targetScore,
  }));

  const explainGap = async (skillName: string, currentScore: number, targetScore: number) => {
    setLoadingExplain(true);
    try {
      const json = await callGemini<{
        explanation?: string;
        prerequisites?: string[];
        priorityAction?: string;
      }>('skill_gap_explain', {
        branch: profile.branchId,
        skillName,
        currentScore,
        targetScore,
        roleTitle: activeRole.title,
        overallReadiness: skillAnalysis.readinessScore,
      });
      setAiExplanation({
        skill: skillName,
        explanation: json.data?.explanation ?? 'Focus on targeted practice and reassessment.',
        prerequisites: json.data?.prerequisites ?? [],
        priorityAction: json.data?.priorityAction ?? 'Complete recommended coursework.',
        mode: json.mode ?? 'fallback',
      });
    } catch {
      setAiExplanation({
        skill: skillName,
        explanation: `${skillName} is ${targetScore - currentScore} points below the ${activeRole.title} benchmark.`,
        prerequisites: ['Core fundamentals'],
        priorityAction: 'Complete a practical lab and retake the domain assessment.',
        mode: 'fallback',
      });
    } finally {
      setLoadingExplain(false);
    }
  };

  return (
    <AppShell
      title="Skill Gap Analysis"
      headerRight={
        <>
          <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-label-md text-light-primary">
            Benchmark: {activeRole.title}
          </span>
          <Link
            to="/courses"
            className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            Bridge Priority Gaps
          </Link>
        </>
      }
    >
      {/* Radar + Priority Gaps */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">Current vs Target Proficiency Radar</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {skillAnalysis.gaps.length} core competencies for {activeRole.title}
            </p>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#C6C5D1" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#0B1C30', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Role Target" dataKey="Target" stroke="#544FC0" fill="#544FC0" fillOpacity={0.1} strokeDasharray="5 4" />
                <Radar name="Your Current Level" dataKey="Current" stroke="#07809E" fill="#07809E" fillOpacity={0.25} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface">Priority Skill Gaps</h2>
            <div className="flex flex-col gap-3">
              {skillAnalysis.weaknesses.slice(0, 2).map((w, idx) => (
                <div key={w.competencyId} className="p-4 rounded-md bg-light-surface border border-warning/30 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      {idx + 1}. {w.name}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-mono-sm tabular-nums">
                      -{w.gap} pts gap
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    <strong className="text-light-on-surface">Why it matters:</strong> {w.industryRelevance}
                  </p>
                  <button
                    type="button"
                    onClick={() => explainGap(w.name, w.currentScore, w.targetScore)}
                    className="self-start font-label text-label-sm text-light-secondary hover:underline"
                  >
                    {loadingExplain ? 'Analysing...' : 'Explain gap & prerequisites with AI →'}
                  </button>
                </div>
              ))}
            </div>

            {aiExplanation && (
              <div className="p-4 rounded-md bg-cyan-tint/60 border border-cyan-accent/30 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-on-cyan-tint">AI Diagnosis: {aiExplanation.skill}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">{aiExplanation.mode}</span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface">{aiExplanation.explanation}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  <strong>Next:</strong> {aiExplanation.priorityAction}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-5 shadow-sm">
              <p className="font-label text-label-md text-success mb-2">Verified Strengths</p>
              <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface">
                {skillAnalysis.strengths.length > 0 ? (
                  skillAnalysis.strengths.map((s) => (
                    <li key={s.competencyId}>
                      • {s.name} ({s.currentScore}%)
                    </li>
                  ))
                ) : (
                  <li className="text-light-on-surface-variant">
                    Complete domain assessments to verify strengths within 10 pts of target.
                  </li>
                )}
              </ul>
            </div>
            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-5 shadow-sm">
              <p className="font-label text-label-md text-warning mb-2">Key Weaknesses</p>
              <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface">
                {skillAnalysis.weaknesses.length > 0 ? (
                  skillAnalysis.weaknesses.slice(0, 3).map((w) => (
                    <li key={w.competencyId}>
                      • {w.name} ({w.currentScore}%)
                    </li>
                  ))
                ) : (
                  <li className="text-light-on-surface-variant">
                    No critical skill gaps remaining for this target role.
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Evidence Comparison Table */}
      <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">Role-Specific Competency Comparison & Evidence</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Distinguishes between self-claimed skills, diagnostic assessments, and practically demonstrated projects.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">Claimed</span>
            <span className="px-2.5 py-1 rounded-full bg-cyan-tint text-on-cyan-tint font-label text-label-sm">Assessed</span>
            <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              Practically Demonstrated
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant/60 text-light-on-surface-variant font-label text-label-md">
                <th className="py-3 pr-4">Competency</th>
                <th className="py-3 px-4">Evidence Tier</th>
                <th className="py-3 px-4">Current</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Gap</th>
                <th className="py-3 pl-4">Industry Relevance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 font-body text-body-md">
              {skillAnalysis.gaps.map((g) => (
                <tr key={g.competencyId}>
                  <td className="py-3.5 pr-4 font-semibold text-light-on-surface">{g.name}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        g.evidenceTier === 'Practically Demonstrated'
                          ? 'bg-success-container text-on-success-container'
                          : g.evidenceTier === 'Assessed'
                            ? 'bg-cyan-tint text-on-cyan-tint'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {g.evidenceTier}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-light-primary">{g.currentScore}%</td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-light-on-surface-variant">{g.targetScore}%</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-mono text-mono-sm ${
                        g.gap <= 10
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      -{g.gap}%
                    </span>
                  </td>
                  <td className="py-3.5 pl-4 text-light-on-surface-variant">{g.industryRelevance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 rounded-md bg-light-surface border border-light-outline-variant/60 flex items-center gap-2.5">
          <span className="material-symbols-outlined text-light-on-surface-variant text-[18px]" aria-hidden="true">info</span>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Competency scores reflect verified diagnostic and project evidence for your selected role—they are an analytical readiness benchmark, not a guaranteed measure of employability.
          </p>
        </div>
      </section>
    </AppShell>
  );
};
