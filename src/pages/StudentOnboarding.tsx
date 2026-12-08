import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { ENGINEERING_BRANCHES } from '../data/taxonomy';
import type { BranchId } from '../types';

export const StudentOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile } = useApp();

  const [step, setStep] = useState(2);
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [college, setCollege] = useState(profile.college);
  const [semester, setSemester] = useState(profile.semester);
  const [cgpa, setCgpa] = useState(profile.cgpa);
  const [branchId, setBranchId] = useState<BranchId>(profile.branchId);
  const [skills, setSkills] = useState<string[]>(profile.claimedSkills);
  const [newSkill, setNewSkill] = useState('');
  const [interests, setInterests] = useState<string[]>(profile.careerInterests);
  const [projectTitle, setProjectTitle] = useState(profile.projects[0]?.title ?? '');
  const [projectSummary, setProjectSummary] = useState(profile.projects[0]?.summary ?? '');
  const [error, setError] = useState('');

  const allInterestOptions = ['Embedded Systems', 'Edge AI & TinyML', 'EV Powertrain', 'VLSI Design', 'Cloud & AI/ML', 'Robotics'];

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkill('');
    }
  };

  const toggleInterest = (item: string) => {
    setInterests((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const handleContinue = () => {
    if (!fullName.trim() || !email.includes('@') || !college.trim()) {
      setError('Please enter your full name, valid institutional email, and college.');
      return;
    }
    setError('');
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      college: college.trim(),
      semester,
      cgpa,
      branchId,
      claimedSkills: skills,
      careerInterests: interests,
      projects: projectTitle.trim()
        ? [
            {
              id: profile.projects[0]?.id ?? `proj-${Date.now()}`,
              title: projectTitle.trim(),
              year: '2026',
              summary: projectSummary.trim() || 'Engineering capstone implementation.',
              techStack: skills.slice(0, 3),
              verified: true,
            },
          ]
        : profile.projects,
      onboardingComplete: true,
    });
    navigate('/domain-explorer');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant/60">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark />
            <span className="font-headline text-title-md text-light-primary">INTERBRIDGE</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">Step {step} of 4</span>
            <Link
              to="/dashboard"
              className="px-3.5 py-1.5 rounded-DEFAULT border border-light-outline-variant font-label text-label-md text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low transition-colors"
            >
              Skip to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 flex flex-col gap-8">
        {/* Stepper */}
        <section aria-label="Onboarding progress" className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-6 shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              [1, 'Personal Details', 'Identity & contact'],
              [2, 'Academic Profile', 'Branch & college'],
              [3, 'Skills & Projects', 'Certifications'],
              [4, 'Career Interests', 'Target domains'],
            ].map(([n, label, sub]) => {
              const num = Number(n);
              const active = step === num;
              const done = num < step;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setStep(num)}
                  className={`text-left p-3 rounded-md flex items-center gap-3 transition-colors ${
                    active
                      ? 'border-2 border-light-secondary bg-light-surface-container-low'
                      : 'border border-light-outline-variant/50 bg-light-surface-container-lowest hover:bg-light-surface-container-low/50'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-mono-sm shrink-0 ${
                      done
                        ? 'bg-success-container text-on-success-container'
                        : active
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {num}
                  </span>
                  <div>
                    <p className={`font-label text-label-md ${active ? 'text-light-primary' : 'text-light-on-surface'}`}>{label}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{sub}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Form Card */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-8 shadow-sm flex flex-col gap-8">
          <div>
            <h1 className="font-headline text-headline-lg text-light-primary mb-1">Build Your Engineering Profile</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              INTERBRIDGE uses your branch, skills, and project history to calibrate assessments and your personal career roadmap.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-md bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Institutional Email</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[18px]" aria-hidden="true">
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">College / University</span>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Current Semester</span>
                <select
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
                >
                  {[5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Current CGPA</span>
                <input
                  type="text"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Branch Selection */}
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-light-on-surface">Engineering Branch</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {ENGINEERING_BRANCHES.map((b) => {
                const selected = branchId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBranchId(b.id)}
                    className={`p-3.5 rounded-md text-left transition-colors ${
                      selected
                        ? 'border-2 border-light-secondary bg-light-surface-container-low'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-secondary'
                    }`}
                  >
                    <p className={`font-title text-title-md ${selected ? 'text-light-primary' : 'text-light-on-surface'}`}>{b.code}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{b.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skills & Career Interests */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-light-outline-variant/50">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">Existing Technical Skills</span>
                <span className="font-label text-label-sm text-success">{skills.length} added</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => setSkills(skills.filter((s) => s !== skill))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"
                  >
                    <span>{skill}</span>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">close</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                  placeholder="Add a technical skill..."
                  className="flex-1 rounded-DEFAULT border border-light-outline-variant px-3 py-1.5 font-body text-body-sm focus:border-light-secondary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-3.5 py-1.5 rounded-DEFAULT border border-light-outline-variant font-label text-label-md text-light-primary hover:bg-light-surface-container-low"
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">Career Interests</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">Select 2 or more</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {allInterestOptions.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`px-3 py-1.5 rounded-full font-label text-label-md transition-colors ${
                        active
                          ? 'bg-cyan-tint text-on-cyan-tint border border-cyan-accent/30'
                          : 'bg-light-surface-container-low text-light-on-surface-variant'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 p-3 rounded-md bg-success-container/40 border border-success/20 flex items-center gap-2">
                <span className="material-symbols-outlined text-success text-[18px]" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-sm text-on-success-container">
                  Profile fields validated. Ready to explore engineering domains and target roles.
                </span>
              </div>
            </div>
          </div>

          {/* Highlighted Project */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 rounded-md bg-light-surface border border-light-outline-variant/60 flex flex-col gap-2">
              <span className="font-label text-label-md text-light-primary">Highlighted Project</span>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Project title"
                className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-title text-title-md text-light-on-surface"
              />
              <textarea
                rows={2}
                value={projectSummary}
                onChange={(e) => setProjectSummary(e.target.value)}
                placeholder="Describe architecture, metrics, and outcomes..."
                className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-light-on-surface-variant"
              />
            </div>

            <div className="p-4 rounded-md bg-light-surface border border-light-outline-variant/60 flex flex-col gap-1.5 justify-center">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-primary">Certification</span>
                <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                  Verified
                </span>
              </div>
              <p className="font-title text-title-md text-light-on-surface">
                {profile.certifications[0]?.title ?? 'ARM Cortex-M Architecture & RTOS'}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {profile.certifications[0]?.issuer ?? 'Coursera / Arm Education'} · {profile.certifications[0]?.completedAt ?? 'Aug 2026'}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-light-outline-variant/50 flex items-center justify-between gap-4">
            <Link
              to="/"
              className="px-5 py-2.5 rounded-DEFAULT border border-light-outline-variant font-label text-label-lg text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low transition-colors"
            >
              Back to Overview
            </Link>
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors"
            >
              <span>Continue to Career Domain Explorer</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
