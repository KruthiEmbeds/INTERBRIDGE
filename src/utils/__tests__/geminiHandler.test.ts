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
      const res = await handleGeminiRequest(
        { action, context: { roleTitle: 'AI / ML Systems Engineer', domain: 'Machine Learning' } },
        ''
      );
      assert.equal(res.mode, 'fallback');
      assert.ok(res.data && typeof res.data === 'object');
    }
  });

  it('rejects unsupported actions and normalizes non-object context safely', async () => {
    await assert.rejects(
      () => handleGeminiRequest({ action: 'invalid_action' as never, context: {} }, ''),
      /Unsupported Gemini action/
    );

    const res = await handleGeminiRequest(
      { action: 'skill_gap_explain', context: ['invalid-array'] as unknown as Record<string, unknown> },
      ''
    );
    assert.equal(res.mode, 'fallback');
    assert.equal(typeof res.data.explanation, 'string');
  });

  it('scores mock_interview depth and wraps up at turnCount >= 5', async () => {
    const shallow = await handleGeminiRequest(
      { action: 'mock_interview', context: { turnCount: 1, lastAnswer: 'Yes, I used C.' } },
      ''
    );
    const deep = await handleGeminiRequest(
      {
        action: 'mock_interview',
        context: {
          turnCount: 2,
          lastAnswer: 'We used a FreeRTOS mutex and DMA ring buffer to bound interrupt latency under 50us.',
        },
      },
      ''
    );
    assert.ok(
      (deep.data.feedback as { overallScore: number }).overallScore >
        (shallow.data.feedback as { overallScore: number }).overallScore
    );

    const finalTurn = await handleGeminiRequest(
      { action: 'mock_interview', context: { turnCount: 5, lastAnswer: 'Final summary.' } },
      ''
    );
    assert.ok(String(finalTurn.data.nextQuestion).includes('Thank you for completing'));
  });

  it('generates 3 domain-specific interview questions in fallback mode', async () => {
    const res = await handleGeminiRequest(
      {
        action: 'interview_questions',
        context: { domain: 'Embedded Systems', roleTitle: 'Embedded Systems Engineer', weakSkills: ['FreeRTOS'] },
      },
      ''
    );
    const questions = res.data.questions as Array<{ question: string; topicTag: string; difficulty: string }>;
    assert.equal(Array.isArray(questions), true);
    assert.equal(questions.length, 3);
    assert.ok(questions[0].question.includes('Embedded Systems'));
  });

  it('never leaks API keys or placeholder keys in fallback output', async () => {
    const res = await handleGeminiRequest(
      { action: 'course_recommend', context: { branch: 'CSE', roleTitle: 'AI Engineer' } },
      'your-gemini-api-key'
    );
    assert.equal(res.mode, 'fallback');
    assert.equal(JSON.stringify(res).includes('your-gemini-api-key'), false);
  });
});
