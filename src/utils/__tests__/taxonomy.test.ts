import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINEERING_BRANCHES, TECHNICAL_DOMAINS, CAREER_ROLES } from '../../data/taxonomy.ts';
import { ASSESSMENT_MODULES, QUESTION_BANK } from '../../data/questions.ts';
import { SEED_COURSES } from '../../data/courses.ts';

describe('INTERBRIDGE Taxonomy, Assessment & Course Catalogue Integrity', () => {
  it('provides all 5 core engineering branches with mapped domains and career roles', () => {
    const branchIds = ENGINEERING_BRANCHES.map((b) => b.id);
    for (const expected of ['EEE', 'CSE', 'Aerospace', 'Mechanical', 'Civil'] as const) {
      assert.ok(branchIds.includes(expected), `Missing branch ${expected}`);
      assert.ok(TECHNICAL_DOMAINS.some((d) => d.branchId === expected), `Missing domains for ${expected}`);
      assert.ok(CAREER_ROLES.some((r) => r.branchId === expected), `Missing career roles for ${expected}`);
    }
  });

  it('links every career role to valid domainIds and non-empty benchmarks', () => {
    const validDomainIds = new Set(TECHNICAL_DOMAINS.map((d) => d.id));
    for (const role of CAREER_ROLES) {
      assert.ok(role.domainIds.length > 0, `Role ${role.id} has no domainIds`);
      for (const dId of role.domainIds) {
        assert.ok(validDomainIds.has(dId), `Role ${role.id} references unknown domain ${dId}`);
      }
      assert.ok(role.benchmarks.length >= 3, `Role ${role.id} should have at least 3 skill benchmarks`);
    }
  });

  it('ensures every objective assessment module has valid questions and answer indices', () => {
    assert.equal(ASSESSMENT_MODULES.length, 8);
    for (const mod of ASSESSMENT_MODULES) {
      if (mod.category === 'AI_MOCK') continue;
      const qs = QUESTION_BANK.filter((q) => q.moduleId === mod.id);
      assert.ok(qs.length > 0, `Module ${mod.id} has no questions in QUESTION_BANK`);
      for (const q of qs) {
        assert.ok(q.options.length >= 2, `Question ${q.id} must have at least 2 options`);
        assert.ok(
          q.correctIndex >= 0 && q.correctIndex < q.options.length,
          `Question ${q.id} has out-of-range correctIndex`
        );
        assert.ok(q.explanation.length > 0, `Question ${q.id} missing explanation`);
      }
    }
  });

  it('ensures seed courses have valid competency mappings and HTTPS provider URLs', () => {
    assert.ok(SEED_COURSES.length >= 6);
    for (const course of SEED_COURSES) {
      assert.ok(course.competencyIds.length > 0, `Course ${course.id} missing competencyIds`);
      assert.ok(course.url.startsWith('https://'), `Course ${course.id} URL must use https://`);
    }
  });
});
