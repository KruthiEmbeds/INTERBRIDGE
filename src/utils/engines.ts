import type {
  AssessmentAttempt,
  CareerRole,
  CourseItem,
  CourseStatus,
  EvidenceTier,
  Question,
  RoadmapMilestone,
  SkillGapItem,
  StudentProfile,
} from '../types';

/**
 * Deterministic grading for objective assessments.
 * Never delegates score calculation to an LLM.
 */
export function gradeAssessment(
  questions: Question[],
  responses: Record<string, number>
): {
  scorePct: number;
  correctCount: number;
  competencyScores: Record<string, number>;
} {
  if (questions.length === 0) {
    return { scorePct: 0, correctCount: 0, competencyScores: {} };
  }

  let correctCount = 0;
  const compTotals: Record<string, { correct: number; total: number }> = {};

  for (const q of questions) {
    const selected = responses[q.id];
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) correctCount += 1;

    if (q.competencyId) {
      if (!compTotals[q.competencyId]) {
        compTotals[q.competencyId] = { correct: 0, total: 0 };
      }
      compTotals[q.competencyId].total += 1;
      if (isCorrect) compTotals[q.competencyId].correct += 1;
    }
  }

  const scorePct = Math.round((correctCount / questions.length) * 100);
  const competencyScores: Record<string, number> = {};
  for (const [compId, stats] of Object.entries(compTotals)) {
    competencyScores[compId] = Math.round((stats.correct / stats.total) * 100);
  }

  return { scorePct, correctCount, competencyScores };
}

/**
 * Computes transparent, evidence-weighted skill gaps for a student's target role.
 */
export function computeSkillGaps(
  profile: StudentProfile,
  role: CareerRole,
  attempts: AssessmentAttempt[],
  courseProgress: Record<string, { status: CourseStatus; progressPct: number }>,
  courses: CourseItem[]
): {
  gaps: SkillGapItem[];
  readinessScore: number;
  strengths: SkillGapItem[];
  weaknesses: SkillGapItem[];
} {
  const gaps: SkillGapItem[] = role.benchmarks.map((bench) => {
    // 1. Check assessed scores from completed attempts
    const assessedValues: number[] = [];
    let hasPractical = false;

    for (const attempt of attempts) {
      const score = attempt.competencyScores[bench.competencyId];
      if (typeof score === 'number') {
        assessedValues.push(score);
        if (attempt.moduleId === 'mod-practical' && score >= 65) {
          hasPractical = true;
        }
      }
    }

    // 2. Check verified project evidence
    const hasVerifiedProject = profile.projects.some(
      (p) =>
        p.verified &&
        (p.summary.toLowerCase().includes(bench.name.split(' ')[0].toLowerCase()) ||
          p.techStack.some((t) => bench.name.toLowerCase().includes(t.toLowerCase())))
    );

    // 3. Check claimed skills
    const isClaimed = profile.claimedSkills.some(
      (s) =>
        bench.name.toLowerCase().includes(s.toLowerCase()) ||
        s.toLowerCase().includes(bench.name.split(' ')[0].toLowerCase())
    );

    // 4. Course completion bonus (capped; reassessment validates full mastery)
    let courseBonus = 0;
    for (const c of courses) {
      if (c.competencyIds.includes(bench.competencyId)) {
        const prog = courseProgress[c.id];
        if (prog?.status === 'COMPLETED') courseBonus = Math.max(courseBonus, 8);
        else if (prog?.status === 'IN_PROGRESS') courseBonus = Math.max(courseBonus, 3);
      }
    }

    let evidenceTier: EvidenceTier = 'Claimed';
    let currentScore = isClaimed ? 52 : 38;

    if (assessedValues.length > 0) {
      evidenceTier = 'Assessed';
      const avgAssessed = Math.round(assessedValues.reduce((a, b) => a + b, 0) / assessedValues.length);
      currentScore = Math.min(100, avgAssessed + courseBonus);
    } else {
      currentScore = Math.min(60, currentScore + courseBonus);
    }

    if (hasPractical || (hasVerifiedProject && assessedValues.length > 0)) {
      evidenceTier = 'Practically Demonstrated';
    }

    const gap = Math.max(0, bench.targetScore - currentScore);

    return {
      competencyId: bench.competencyId,
      name: bench.name,
      currentScore,
      targetScore: bench.targetScore,
      gap,
      evidenceTier,
      importance: bench.importance,
      prerequisites: bench.prerequisites,
      industryRelevance: bench.industryRelevance,
      priorityRank: 0,
    };
  });

  // Sort by weighted gap priority
  const importanceWeight = { CRITICAL: 1.3, HIGH: 1.1, MEDIUM: 1.0 };
  const sorted = [...gaps].sort(
    (a, b) => b.gap * importanceWeight[b.importance] - a.gap * importanceWeight[a.importance]
  );
  sorted.forEach((item, idx) => {
    item.priorityRank = idx + 1;
  });

  // Explainable overall readiness score (0-100)
  const totalTarget = gaps.reduce((sum, g) => sum + g.targetScore, 0) || 1;
  const totalCurrent = gaps.reduce((sum, g) => sum + Math.min(g.currentScore, g.targetScore), 0);
  const readinessScore = Math.min(100, Math.round((totalCurrent / totalTarget) * 100));

  const strengths = [...gaps].filter((g) => g.gap <= 10).sort((a, b) => b.currentScore - a.currentScore);
  const weaknesses = [...sorted].filter((g) => g.gap > 10);

  return { gaps: sorted, readinessScore, strengths, weaknesses };
}

/**
 * Matches curated courses to identified skill gaps.
 */
export function recommendCourses(
  gaps: SkillGapItem[],
  courses: CourseItem[],
  courseProgress: Record<string, { status: CourseStatus; progressPct: number }>
): Array<CourseItem & { impactLabel: string; relevanceScore: number; progress: { status: CourseStatus; progressPct: number } }> {
  const gapMap = new Map(gaps.map((g) => [g.competencyId, g]));

  return courses
    .map((course) => {
      let maxGap = 0;
      let matchedSkill = '';
      let relevanceScore = 0;

      for (const compId of course.competencyIds) {
        const g = gapMap.get(compId);
        if (g) {
          relevanceScore += g.gap + (g.importance === 'CRITICAL' ? 15 : 5);
          if (g.gap >= maxGap) {
            maxGap = g.gap;
            matchedSkill = g.name.split(' ')[0];
          }
        }
      }

      if (course.isFree) relevanceScore += 4;
      const progress = courseProgress[course.id] ?? { status: 'NOT_STARTED' as CourseStatus, progressPct: 0 };
      if (progress.status === 'COMPLETED') relevanceScore -= 30;

      const impactLabel =
        progress.status === 'COMPLETED'
          ? 'Completed'
          : maxGap > 0
            ? `Closes -${maxGap}% ${matchedSkill} Gap`
            : 'Role Enrichment';

      return {
        ...course,
        impactLabel,
        relevanceScore,
        progress,
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
}

/**
 * Generates a 5-phase personalised career roadmap from skill gaps and courses.
 */
export function generateRoadmapMilestones(
  role: CareerRole,
  gaps: SkillGapItem[],
  recommendedCourses: ReturnType<typeof recommendCourses>
): RoadmapMilestone[] {
  const topGaps = gaps.filter((g) => g.gap > 0).slice(0, 3);
  const topCourses = recommendedCourses.slice(0, 2);

  const milestones: RoadmapMilestone[] = [
    // Phase 1: Foundation Development
    {
      id: 'ms-p1-1',
      phaseNumber: 1,
      phaseTitle: 'Phase 1: Foundation Development',
      title: `Core ${role.branchId} Fundamentals Review`,
      description: 'Consolidate prerequisite concepts before tackling advanced role competencies.',
      resourceName: 'INTERBRIDGE Foundation Brief',
      prerequisites: [],
      estimatedDuration: '6 hrs',
      expectedOutcome: 'Baseline readiness across core branch fundamentals.',
      status: 'COMPLETED',
    },
    {
      id: 'ms-p1-2',
      phaseNumber: 1,
      phaseTitle: 'Phase 1: Foundation Development',
      title: 'Baseline Diagnostic Assessment',
      description: 'Establish initial proficiency across aptitude and domain-specific benchmarks.',
      resourceName: 'Assessment Centre',
      prerequisites: [],
      estimatedDuration: '60 min',
      expectedOutcome: 'Verified baseline competency profile.',
      status: 'COMPLETED',
    },
    // Phase 2: Technical Skill Development
    ...(topCourses.length > 0
      ? topCourses.map((c, idx) => ({
          id: `ms-p2-${idx + 1}`,
          phaseNumber: 2 as const,
          phaseTitle: 'Phase 2: Technical Skill Development',
          title: c.title,
          description: `Close priority skill gap (${c.impactLabel}).`,
          resourceName: c.provider,
          prerequisites: ['Baseline Diagnostic Assessment'],
          estimatedDuration: `${c.durationHours} hrs`,
          expectedOutcome: `Raise ${c.skillsCovered[0] ?? 'target'} proficiency toward role benchmark.`,
          competencyId: c.competencyIds[0],
          status: (c.progress.status === 'COMPLETED'
            ? 'COMPLETED'
            : c.progress.status === 'IN_PROGRESS'
              ? 'IN_PROGRESS'
              : 'UPCOMING') as RoadmapMilestone['status'],
        }))
      : []),
    // Phase 3: Practical Experience
    {
      id: 'ms-p3-1',
      phaseNumber: 3,
      phaseTitle: 'Phase 3: Practical Experience',
      title: `Hands-On ${role.title} Capstone Lab`,
      description: `Build and debug a production-style ${topGaps[0]?.name ?? role.title} implementation.`,
      resourceName: 'Practical Problem-Solving Lab',
      prerequisites: ['Phase 2 Technical Courses'],
      estimatedDuration: '12 hrs',
      expectedOutcome: 'Upgrade competency evidence tier to Practically Demonstrated.',
      competencyId: topGaps[0]?.competencyId,
      status: 'UPCOMING',
    },
    // Phase 4: Competency Validation
    {
      id: 'ms-p4-1',
      phaseNumber: 4,
      phaseTitle: 'Phase 4: Competency Validation',
      title: 'Domain Reassessment (Target: 85%+)',
      description: 'Validate measurable skill improvement after completing courses and labs.',
      resourceName: 'Assessment Centre',
      prerequisites: ['Phase 3 Capstone Lab'],
      estimatedDuration: '60 min',
      expectedOutcome: 'Confirmed readiness score gain.',
      status: 'UPCOMING',
    },
    // Phase 5: Industry Preparation
    {
      id: 'ms-p5-1',
      phaseNumber: 5,
      phaseTitle: 'Phase 5: Industry Preparation',
      title: 'AI Technical & HR Mock Interview',
      description: 'Practise role-calibrated technical deep-dives and STAR behavioral responses.',
      resourceName: 'AI Mock Interview Coach',
      prerequisites: ['Domain Reassessment'],
      estimatedDuration: '30 min',
      expectedOutcome: 'Interview-ready communication and verified readiness summary.',
      status: 'UPCOMING',
    },
  ];

  return milestones;
}
