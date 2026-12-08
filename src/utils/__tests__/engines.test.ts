import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { gradeAssessment, computeSkillGaps, recommendCourses, generateRoadmapMilestones } from '../engines.ts';
import { CAREER_ROLES } from '../../data/taxonomy.ts';
import { SEED_COURSES } from '../../data/courses.ts';
import type { Question, StudentProfile } from '../../types/index.ts';

describe('INTERBRIDGE Deterministic Engines', () => {
  it('grades objective assessments deterministically', () => {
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

    const result = gradeAssessment(questions, { q1: 1, q2: 1 });
    assert.equal(result.correctCount, 1);
    assert.equal(result.scorePct, 50);
    assert.equal(result.competencyScores['comp-rtos'], 100);
    assert.equal(result.competencyScores['comp-emb-c'], 0);
  });

  it('computes skill gaps, recommends courses, and builds a 5-phase roadmap', () => {
    const role = CAREER_ROLES[0];
    const profile: StudentProfile = {
      id: 'stu-1',
      fullName: 'Ananya',
      email: 'ananya@nitt.edu',
      college: 'NIT Tiruchirappalli',
      semester: 7,
      cgpa: '8.74 / 10',
      branchId: 'EEE',
      selectedDomainIds: ['eee-embedded', 'eee-iot'],
      primaryRoleId: role.id,
      claimedSkills: ['Embedded C'],
      tools: ['C / C++'],
      careerInterests: ['Embedded Systems'],
      projects: [],
      certifications: [],
      onboardingComplete: true,
    };

    const { gaps, readinessScore } = computeSkillGaps(profile, role, [], {}, SEED_COURSES);
    assert.ok(gaps.length > 0);
    assert.ok(readinessScore >= 0 && readinessScore <= 100);

    const recs = recommendCourses(gaps, SEED_COURSES, {});
    assert.ok(recs.length > 0);

    const roadmap = generateRoadmapMilestones(role, gaps, recs);
    const phases = new Set(roadmap.map((m) => m.phaseNumber));
    assert.deepEqual([...phases].sort(), [1, 2, 3, 4, 5]);
  });
});
