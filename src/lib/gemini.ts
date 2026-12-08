export type GeminiAction =
  | 'mock_interview'
  | 'interview_questions'
  | 'skill_gap_explain'
  | 'course_recommend'
  | 'roadmap_generate'
  | 'project_feedback';

export interface GeminiClientResponse<T = Record<string, unknown>> {
  mode: 'gemini' | 'fallback';
  model?: string;
  data: T;
}

export async function callGemini<T = Record<string, unknown>>(
  action: GeminiAction,
  context: Record<string, unknown>
): Promise<GeminiClientResponse<T>> {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, context }),
  });

  if (!res.ok) {
    throw new Error(`Gemini request failed (${res.status})`);
  }

  return (await res.json()) as GeminiClientResponse<T>;
}
