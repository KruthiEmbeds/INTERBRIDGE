import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { handleGeminiRequest } from '../../../api/geminiHandler.ts';

describe('Gemini Handler & Input Validation', () => {
  it('returns deterministic fallback for all supported actions when API key is absent', async () => {
    const actions = [
      'mock_interview',
      'interview_questions',
      'skill_gap_explain',
      'course_recommend',
      'roadmap_generate',
      'project_feedback',
    ] as const;

    for (const action of actions) {
      const res = await handleGeminiRequest({ action, context: { roleTitle: 'AI / ML Systems Engineer', domain: 'Machine Learning' } }, '');
      assert.equal(res.mode, 'fallback');
      assert.ok(res.data && typeof res.data === 'object');
    }
  });

  it('rejects unsupported actions', async () => {
    await assert.rejects(
      () => handleGeminiRequest({ action: 'invalid_action' as never, context: {} }, ''),
      /Unsupported Gemini action/
    );
  });

  it('generates 3 domain-specific interview questions in fallback mode', async () => {
    const res = await handleGeminiRequest(
      { action: 'interview_questions', context: { domain: 'Embedded Systems', roleTitle: 'Embedded Systems Engineer', weakSkills: ['FreeRTOS'] } },
      ''
    );
    const questions = res.data.questions as Array<{ question: string; topicTag: string; difficulty: string }>;
    assert.equal(Array.isArray(questions), true);
    assert.equal(questions.length, 3);
    assert.ok(questions[0].question.includes('Embedded Systems'));
  });
});
