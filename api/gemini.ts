import { handleGeminiRequest, type GeminiActionPayload } from './geminiHandler';

export default async function handler(
  req: { method?: string; body?: GeminiActionPayload },
  res: { status: (code: number) => { json: (body: unknown) => void } }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const result = await handleGeminiRequest(req.body ?? { action: 'skill_gap_explain', context: {} });
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid request payload';
    res.status(400).json({ error: message });
  }
}
