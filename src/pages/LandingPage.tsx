import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { skillAnalysis } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Marketing Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant/60">
        <div className="max-w-[1360px] mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark size="md" />
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-primary tracking-tight leading-none">
                INTERBRIDGE
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant leading-none mt-0.5">
                Intelligence Layer
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            <a href="#ecosystem" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors">
              Ecosystem
            </a>
            <a href="#how-it-works" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors">
              How It Works
            </a>
            <a href="#features" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors">
              Features
            </a>
            <Link to="/domain-explorer" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors">
              Career Explorer
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-DEFAULT font-label text-label-lg text-light-primary hover:bg-light-surface-container-low transition-colors"
            >
              Student Portal
            </Link>
            <Link
              to="/onboarding"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-light-surface-container-lowest border-b border-light-outline-variant/50">
          <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-cyan-tint text-on-cyan-tint border border-cyan-accent/20">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">hub</span>
                <span className="font-label text-label-md">The Intelligence Layer Between Education and Employment</span>
              </div>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-primary">
                Your Skills. Your Potential. Your Industry-Ready Future.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
                INTERBRIDGE connects engineering students, colleges, and industry hiring teams through AI-powered competency diagnostics, personalised career roadmaps, and verified readiness benchmarks.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/onboarding"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors"
                >
                  <span>Get Started</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
                >
                  Explore Platform
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-light-outline-variant/50 max-w-xl">
                <div>
                  <p className="font-mono text-headline-md text-light-primary tabular-nums">5</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Engineering branches mapped</p>
                </div>
                <div>
                  <p className="font-mono text-headline-md text-light-secondary tabular-nums">24+</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Technical domains & roles</p>
                </div>
                <div>
                  <p className="font-mono text-headline-md text-cyan-accent tabular-nums">8</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Diagnostic & AI modules</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-light-surface-container-low rounded-xl border border-light-outline-variant/60 p-5 shadow-sm flex flex-col gap-4">
                <div className="rounded-lg bg-light-primary p-6 text-light-on-primary flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-inverse-primary">ECOSYSTEM TELEMETRY</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                      Active
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-md bg-light-primary-container/70">
                      <span className="material-symbols-outlined text-[#6CD3F7] text-[24px]" aria-hidden="true">school</span>
                      <p className="font-label text-label-sm mt-1">Students</p>
                    </div>
                    <div className="p-3 rounded-md bg-light-primary-container/70">
                      <span className="material-symbols-outlined text-[#6CD3F7] text-[24px]" aria-hidden="true">account_balance</span>
                      <p className="font-label text-label-sm mt-1">Colleges</p>
                    </div>
                    <div className="p-3 rounded-md bg-light-primary-container/70">
                      <span className="material-symbols-outlined text-[#6CD3F7] text-[24px]" aria-hidden="true">precision_manufacturing</span>
                      <p className="font-label text-label-sm mt-1">Industries</p>
                    </div>
                  </div>
                </div>

                <div className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant/50 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">analytics</span>
                    </div>
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">Live Readiness Index</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">Real-time branch & role benchmarking</p>
                    </div>
                  </div>
                  <span className="font-mono text-title-lg text-cyan-accent tabular-nums">{skillAnalysis.readinessScore}%</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Ecosystem Sections */}
        <section id="ecosystem" className="py-16 lg:py-20">
          <div className="max-w-[1360px] mx-auto px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary mb-3">
                One Unified Readiness Ecosystem
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Designed to align academic learning with real-world engineering standards across every stakeholder.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-7 shadow-sm flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">school</span>
                  </div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">For Students</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Discover where you stand against real engineering job roles, close priority skill gaps, and build a verified readiness portfolio.
                  </p>
                  <ul className="flex flex-col gap-2.5 pt-2">
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Branch-specific domain & role explorer</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Personalised 5-phase career roadmaps</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Adaptive AI technical & HR mock interviews</span>
                    </li>
                  </ul>
                </div>
                <Link to="/onboarding" className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:text-light-primary transition-colors">
                  <span>Start student onboarding</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </Link>
              </article>

              <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-7 shadow-sm flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-md bg-cyan-tint text-on-cyan-tint flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">account_balance</span>
                  </div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">For Colleges</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Gain cohort-wide visibility into department skill gaps, curriculum alignment, and placement readiness across every semester.
                  </p>
                  <ul className="flex flex-col gap-2.5 pt-2">
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Department-level competency heatmaps</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Placement cell readiness tracking</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Targeted upskilling intervention insights</span>
                    </li>
                  </ul>
                </div>
                <Link to="/college" className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:text-light-primary transition-colors">
                  <span>Open College Portal (Demo)</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </Link>
              </article>

              <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-7 shadow-sm flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-md bg-light-surface-container text-light-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">precision_manufacturing</span>
                  </div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">For Industries</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Define role competency benchmarks and discover pre-assessed engineering graduates verified on practical problem-solving.
                  </p>
                  <ul className="flex flex-col gap-2.5 pt-2">
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Verified role-specific skill profiles</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Standardised technical & aptitude scoring</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-cyan-accent text-[18px]" aria-hidden="true">check_circle</span>
                      <span>Transparent candidate-to-role matching</span>
                    </li>
                  </ul>
                </div>
                <Link to="/industry" className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:text-light-primary transition-colors">
                  <span>Open Industry Portal (Demo)</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-light-surface-container-lowest border-y border-light-outline-variant/50 py-16 lg:py-20">
          <div className="max-w-[1360px] mx-auto px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary mb-3">How INTERBRIDGE Works</h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                A structured four-stage intelligence loop from academic baseline to verified job readiness.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                ['STEP 01', 'Profile & Branch Setup', 'Select your engineering branch, existing technical skills, projects, and target industry roles.'],
                ['STEP 02', 'Multi-Modal Assessment', 'Complete aptitude, domain-specific technical tests, and practical engineering challenges.'],
                ['STEP 03', 'Skill Gap & Roadmap', 'Review radar gap diagnostics, curated courses, and a phased milestone roadmap.'],
                ['STEP 04', 'AI Interview Readiness', 'Practise with an AI technical interviewer and earn a verified industry readiness score.'],
              ].map(([step, title, desc]) => (
                <div key={step} className="p-6 rounded-lg bg-light-surface border border-light-outline-variant/50 flex flex-col gap-3">
                  <span className="font-mono text-label-md text-cyan-accent">{step}</span>
                  <h3 className="font-title text-title-lg text-light-on-surface">{title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Showcase */}
        <section id="features" className="py-16 lg:py-20">
          <div className="max-w-[1360px] mx-auto px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary mb-3">
                Precision Tools for Engineering Readiness
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Every module is built around real engineering competencies—no generic quizzes or guesswork.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                ['radar', 'Role-Calibrated Skill Gap Radar', 'Compare your current proficiency directly against target industry benchmarks and see why each competency matters for hiring.'],
                ['route', 'Milestone-Driven Career Roadmaps', 'Sequence recommended courses, hands-on projects, and certifications with realistic weekly timelines.'],
                ['fact_check', 'Comprehensive Assessment Centre', 'Evaluate quantitative, logical, and branch-specific technical problem-solving under realistic test conditions.'],
                ['smart_toy', 'AI Mock Interview Coach', 'Simulate technical and HR interviews tailored to your target role with structured follow-ups and instant scoring.'],
              ].map(([icon, title, desc]) => (
                <div key={title} className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-7 shadow-sm flex gap-5">
                  <div className="w-11 h-11 shrink-0 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{icon}</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-title text-title-lg text-light-on-surface">{title}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Footer */}
        <footer className="bg-light-primary text-light-on-primary">
          <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-14">
            <div className="rounded-xl bg-light-primary-container border border-light-on-primary/15 p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-12">
              <div className="max-w-xl flex flex-col gap-2">
                <h2 className="font-headline text-headline-lg text-light-on-primary">Ready to measure your industry readiness?</h2>
                <p className="font-body text-body-md text-light-inverse-primary">
                  Create your engineering profile in under three minutes and unlock your personalised skill gap report and roadmap.
                </p>
              </div>
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition-colors shrink-0"
              >
                <span>Start Free Assessment</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
              </Link>
            </div>
            <div className="pt-8 border-t border-light-on-primary/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="font-headline text-title-md text-light-on-primary">INTERBRIDGE</span>
                <span className="font-body text-body-sm text-light-inverse-primary">
                  · The Intelligence Layer Between Education and Employment
                </span>
              </div>
              <p className="font-body text-body-sm text-light-inverse-primary">
                © 2026 INTERBRIDGE Systems. Built for Students, Colleges & Industries.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};
