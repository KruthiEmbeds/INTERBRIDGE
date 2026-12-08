import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppShell } from '../components/AppShell';

const DEPT_DATA = [
  { dept: 'CSE', readiness: 81, students: 240, curriculumAlign: 86 },
  { dept: 'EEE', readiness: 76, students: 180, curriculumAlign: 79 },
  { dept: 'Mechanical', readiness: 69, students: 165, curriculumAlign: 72 },
  { dept: 'Aerospace', readiness: 73, students: 90, curriculumAlign: 75 },
  { dept: 'Civil', readiness: 67, students: 130, curriculumAlign: 70 },
];

const HEATMAP_ROWS = [
  { competency: 'Core Programming / CAD', CSE: 84, EEE: 78, Mechanical: 74, Aerospace: 76, Civil: 71 },
  { competency: 'System / Circuit Design', CSE: 79, EEE: 81, Mechanical: 72, Aerospace: 74, Civil: 75 },
  { competency: 'RTOS / Cloud / Simulation', CSE: 76, EEE: 58, Mechanical: 61, Aerospace: 65, Civil: 59 },
  { competency: 'Practical Problem-Solving', CSE: 72, EEE: 66, Mechanical: 63, Aerospace: 68, Civil: 62 },
];

export const CollegePortal: React.FC = () => {
  return (
    <AppShell
      title="College Readiness Portal"
      headerRight={
        <span className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
          Simulated Demo Data
        </span>
      }
    >
      <div className="p-4 rounded-md bg-cyan-tint/60 border border-cyan-accent/30 flex items-center gap-2.5">
        <span className="material-symbols-outlined text-on-cyan-tint text-[20px]" aria-hidden="true">info</span>
        <p className="font-body text-body-sm text-light-on-surface">
          <strong>Demonstration Mode:</strong> Department analytics, cohort heatmaps, and training metrics below use simulated institutional data.
        </p>
      </div>

      {/* KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-5 shadow-sm">
          <p className="font-body text-body-sm text-light-on-surface-variant">Cohort Students Tracked</p>
          <p className="font-mono text-headline-md text-light-primary tabular-nums mt-1">805</p>
        </div>
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-5 shadow-sm">
          <p className="font-body text-body-sm text-light-on-surface-variant">Average Readiness Index</p>
          <p className="font-mono text-headline-md text-cyan-accent tabular-nums mt-1">73.8%</p>
        </div>
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-5 shadow-sm">
          <p className="font-body text-body-sm text-light-on-surface-variant">Training Effectiveness Lift</p>
          <p className="font-mono text-headline-md text-success tabular-nums mt-1">+11.4%</p>
        </div>
      </section>

      {/* Department Chart */}
      <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface">Department-Wise Readiness & Curriculum Alignment</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Compares average student readiness against industry curriculum alignment (%).
          </p>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DEPT_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E1ED" />
              <XAxis dataKey="dept" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="readiness" name="Avg Readiness %" fill="#061449" radius={[6, 6, 0, 0]} />
              <Bar dataKey="curriculumAlign" name="Curriculum Alignment %" fill="#06728E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Skill Gap Heatmap */}
      <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-light-on-surface">Department Competency Heatmap</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant/60 font-label text-label-md text-light-on-surface-variant">
                <th className="py-2.5 pr-4">Competency Cluster</th>
                <th className="py-2.5 px-4">CSE</th>
                <th className="py-2.5 px-4">EEE</th>
                <th className="py-2.5 px-4">Mechanical</th>
                <th className="py-2.5 px-4">Aerospace</th>
                <th className="py-2.5 px-4">Civil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 font-mono text-mono-sm">
              {HEATMAP_ROWS.map((row) => (
                <tr key={row.competency}>
                  <td className="py-3 pr-4 font-body font-semibold text-light-on-surface">{row.competency}</td>
                  {[row.CSE, row.EEE, row.Mechanical, row.Aerospace, row.Civil].map((val, idx) => (
                    <td key={idx} className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-DEFAULT ${
                          val >= 75
                            ? 'bg-success-container text-on-success-container'
                            : val >= 65
                              ? 'bg-cyan-tint text-on-cyan-tint'
                              : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {val}%
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
};
