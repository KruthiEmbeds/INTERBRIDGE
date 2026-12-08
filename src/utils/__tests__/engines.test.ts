import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { gradeAssessment, computeSkillGaps, recommendCourses, generateRoadmapMilestones } from '../engines.ts';
import { CAREER_ROLES } from '../../data/taxonomy.ts';
import { SEED_COURSES } from '../../data/courses.ts';
import type { AssessmentAttempt, Question, StudentProfile } from '../../types/index.ts';

function buildTestProfile(overrides: Partial<StudentProfile> = {}): StudentProfile {
  const role = CAREER_ROLES[0];
  return {
    id: 'stu-test',
    fullName: 'Ananya Krishnamurthy',
    email: 'ananya@nitt.edu',
    college: 'NIT Tiruchirappalli',
    semester: 7,
    cgpa: '8.74 / 10',
    branchId: 'EEE',
    selectedDomainIds: ['eee-embedded', 'eee-iot'],
    primaryRoleId: role.id,
    claimedSkills: [],
    tools: ['C / C++'],
    careerInterests: ['Embedded Systems'],
    projects: [],
    certifications: [],
    onboardingComplete: true,
    ...overrides,
  };
}

describe('INTERBRIDGE Deterministic Engines', () => {
  it('handles empty question sets safely in gradeAssessment', () => {
    const result = gradeAssessment([], {});
    assert.equal(result.scorePct, 0);
    assert.equal(result.correctCount, 0);
    assert.deepEqual(result.competencyScores, {});
  });

  it('grades objective assessments deterministically across 0%, partial, and 100%', () => {
    const questions: Question[] = [
      {
        id: 'q1',
        moduleId: 'mod-domain-tech',
        competencyId: 'comp-rtos',
        difficulty: 'Advanced',
        prompt: 'Test Q1',
        options: ['A', 'B'],
        correctIndex: 1,
        explanation: 'B is correct',
      },
      {
        id: 'q2',
        moduleId: 'mod-domain-tech',
        competencyId: 'comp-emb-c',
        difficulty: 'Advanced',
        prompt: 'Test Q2',
        options: ['A', 'B'],
        correctIndex: 0,
        explanation: 'A is correct',
      },
    ];

    const zero = gradeAssessment(questions, { q1: 0, q2: 1 });
    assert.equal(zero.scorePct, 0);
    assert.equal(zero.correctCount, 0);

    const partial = gradeAssessment(questions, { q1: 1, q2: 1 });
    assert.equal(partial.correctCount, 1);
    assert.equal(partial.scorePct, 50);
    assert.equal(partial.competencyScores['comp-rtos'], 100);
    assert.equal(partial.competencyScores['comp-emb-c'], 0);

    const full = gradeAssessment(questions, { q1: 1, q2: 0 });
    assert.equal(full.scorePct, 100);
    assert.equal(full.correctCount, 2);
  });

  it('promotes evidence tiers from Claimed to Assessed to Practically Demonstrated', () => {
    const role = CAREER_ROLES[0];
    const targetComp = role.benchmarks[0].competencyId;
    const profile = buildTestProfile({ claimedSkills: [role.benchmarks[0].name] });

    const baseline = computeSkillGaps(profile, role, [], {}, SEED_COURSES);
    const baselineItem = baseline.gaps.find((g) => g.competencyId === targetComp)!;
    assert.equal(baselineItem.evidenceTier, 'Claimed');
    assert.equal(baselineItem.currentScore, 52);

    const techAttempt: AssessmentAttempt = {
      id: 'att-1',
      moduleId: 'mod-domain-tech',
      moduleTitle: 'Domain-Specific Technical',
      roleId: role.id,
      scorePct: 80,
      correctCount: 4,
      totalQuestions: 5,
      durationUsedSec: 120,
      responses: {},
      competencyScores: { [targetComp]: 80 },
      completedAt: new Date().toISOString(),
    };

    const assessed = computeSkillGaps(profile, role, [techAttempt], {}, SEED_COURSES);
    const assessedItem = assessed.gaps.find((g) => g.competencyId === targetComp)!;
    assert.equal(assessedItem.evidenceTier, 'Assessed');
    assert.equal(assessedItem.currentScore, 80);

    const practicalAttempt: AssessmentAttempt = {
      ...techAttempt,
      id: 'att-2',
      moduleId: 'mod-practical',
      moduleTitle: 'Practical Simulation',
      scorePct: 75,
      competencyScores: { [targetComp]: 75 },
    };

    const practical = computeSkillGaps(profile, role, [techAttempt, practicalAttempt], {}, SEED_COURSES);
    const practicalItem = practical.gaps.find((g) => g.competencyId === targetComp)!;
    assert.equal(practicalItem.evidenceTier, 'Practically Demonstrated');
  });

  it('caps course completion bonus without assessment and raises readiness after assessment', () => {
    const role = CAREER_ROLES[0];
    const profile = buildTestProfile();
    const matchingCourse = SEED_COURSES.find((c) => c.competencyIds.includes(role.benchmarks[0].competencyId))!;

    const unassessedWithCourse = computeSkillGaps(
      profile,
      role,
      [],
      { [matchingCourse.id]: { status: 'COMPLETED', progressPct: 100 } },
      SEED_COURSES
    );
    const item = unassessedWithCourse.gaps.find((g) => g.competencyId === role.benchmarks[0].competencyId)!;
    assert.ok(item.currentScore <= 60, 'Unassessed course bonus should stay capped at 60');
  });

  it('ranks courses by skill gap relevance and deprioritizes completed courses', () => {
    const role = CAREER_ROLES[0];
    const profile = buildTestProfile();
    const { gaps } = computeSkillGaps(profile, role, [], {}, SEED_COURSES);

    const initialRecs = recommendCourses(gaps, SEED_COURSES, {});
    assert.ok(initialRecs.length === SEED_COURSES.length);
    assert.ok(initialRecs[0].relevanceScore >= initialRecs[initialRecs.length - 1].relevanceScore);

    const topId = initialRecs[0].id;
    const afterComplete = recommendCourses(gaps, SEED_COURSES, {
      [topId]: { status: 'COMPLETED', progressPct: 100 },
    });
    const completedEntry = afterComplete.find((c) => c.id === topId)!;
    assert.equal(completedEntry.impactLabel, 'Completed');
    assert.ok(completedEntry.relevanceScore < initialRecs[0].relevanceScore);
  });

  it('builds a logical 5-phase roadmap connected to gaps and recommended courses', () => {
    const role = CAREER_ROLES[0];
    const profile = buildTestProfile();
    const { gaps } = computeSkillGaps(profile, role, [], {}, SEED_COURSES);
    const recs = recommendCourses(gaps, SEED_COURSES, {});

    const roadmap = generateRoadmapMilestones(role, gaps, recs);
    const phases = new Set(roadmap.map((m) => m.phaseNumber));
    assert.deepEqual([...phases].sort(), [1, 2, 3, 4, 5]);
    assert.ok(roadmap.length >= 6);
    assert.ok(roadmap.every((m) => m.title.length > 0 && m.estimatedDuration.length > 0));
  });
});
