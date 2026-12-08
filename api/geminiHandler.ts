import { GoogleGenAI } from '@google/genai';

export interface GeminiActionPayload {
  action:
    | 'mock_interview'
    | 'interview_questions'
    | 'skill_gap_explain'
    | 'course_recommend'
    | 'roadmap_generate'
    | 'project_feedback';
  context: Record<string, unknown>;
}

export interface GeminiResponse {
  mode: 'gemini' | 'fallback';
  model?: string;
  data: Record<string, unknown>;
}

function buildFallbackResponse(payload: GeminiActionPayload): GeminiResponse {
  const { action, context } = payload;

  if (action === 'mock_interview') {
    const turnCount = Number(context.turnCount ?? 1);
    const roleTitle = String(context.roleTitle ?? 'Embedded Systems Engineer');
    const domain = String(context.domain ?? 'Embedded Systems');
    const lastAnswer = String(context.lastAnswer ?? '').trim();
    const hasDepth = lastAnswer.length > 80 || /mutex|queue|interrupt|cache|quantiz|complexity|latency/i.test(lastAnswer);

    return {
      mode: 'fallback',
      data: {
        nextQuestion:
          turnCount >= 5
            ? 'Thank you for completing this technical round. Review your final rubric and suggested improvements on the right.'
            : `Follow-Up Question ${turnCount + 1} · ${domain}: ${
                hasDepth
                  ? `Good point on ${domain} trade-offs. How would you validate deterministic worst-case latency and memory safety for ${roleTitle} under peak load?`
                  : `Can you elaborate on the concrete failure modes and synchronization or edge-case handling you would apply in production for ${roleTitle}?`
              }`,
        topicTag: `${domain} · Production Design`,
        feedback: {
          overallScore: hasDepth ? 82 : 71,
          technicalAccuracy: hasDepth ? 85 : 73,
          clarityStructure: lastAnswer.length > 40 ? 82 : 68,
          edgeCaseDepth: hasDepth ? 76 : 64,
          strengthNote: hasDepth
            ? 'Directly addressed core mechanism and runtime constraints.'
            : 'Concise initial framing of the problem.',
          improvementNote: hasDepth
            ? 'Quantify latency bounds or failure-recovery invariants to demonstrate senior-level mastery.'
            : 'Include concrete primitives, edge cases, and verification steps in your answer.',
        },
      },
    };
  }

  if (action === 'skill_gap_explain') {
    const skillName = String(context.skillName ?? 'Target Competency');
    const current = Number(context.currentScore ?? 55);
    const target = Number(context.targetScore ?? 85);
    return {
      mode: 'fallback',
      data: {
        explanation: `${skillName} currently sits at ${current}% against a ${target}% role benchmark. Closing this ${Math.max(0, target - current)}-point gap requires moving from conceptual familiarity to timed diagnostics and hands-on implementation.`,
        prerequisites: ['Core language fundamentals', 'Debugging & profiling basics'],
        priorityAction: `Complete a focused ${skillName} lab and retake the domain-specific technical assessment to verify improvement.`,
      },
    };
  }

  if (action === 'project_feedback') {
    const title = String(context.title ?? 'Engineering Project');
    const summary = String(context.summary ?? '');
    const rich = summary.length > 60;
    return {
      mode: 'fallback',
      data: {
        overallScore: rich ? 84 : 72,
        strengths: [
          `Clear problem statement for ${title}.`,
          'Relevant alignment with target engineering domain.',
        ],
        improvements: [
          'Document measurable benchmarks (latency, accuracy, throughput, or efficiency).',
          'Add architecture trade-offs and failure-mode testing notes.',
        ],
        rubricNotes: 'Evaluated using deterministic fallback rubric (configure GEMINI_API_KEY for deep AI review).',
      },
    };
  }

  if (action === 'interview_questions') {
    const domain = String(context.domain ?? 'Embedded Systems');
    const roleTitle = String(context.roleTitle ?? 'Engineering Role');
    const weakSkills = Array.isArray(context.weakSkills) ? context.weakSkills.map(String) : [];
    const focusSkill = weakSkills[0] ?? domain;
    return {
      mode: 'fallback',
      data: {
        questions: [
          {
            question: `Walk through a production failure mode in ${domain} related to ${focusSkill}, and how you would diagnose and mitigate it for a ${roleTitle} role.`,
            topicTag: `${domain} · Failure Analysis`,
            difficulty: 'Intermediate',
          },
          {
            question: `How do you benchmark and validate worst-case performance or resource bounds when designing ${domain} systems?`,
            topicTag: `${domain} · Verification`,
            difficulty: 'Intermediate',
          },
          {
            question: `Describe a trade-off you had to make between latency, memory/cost, and reliability in a ${domain} project.`,
            topicTag: `${domain} · Architecture`,
            difficulty: 'Advanced',
          },
        ],
      },
    };
  }

  if (action === 'course_recommend') {
    const roleTitle = String(context.roleTitle ?? 'Target Role');
    const branch = String(context.branch ?? 'Engineering');
    const weakSkills = Array.isArray(context.weakSkills) ? context.weakSkills.map(String) : [];
    const gapText = weakSkills.length > 0 ? weakSkills.slice(0, 3).join(', ') : 'core domain fundamentals';
    return {
      mode: 'fallback',
      data: {
        rationale: `For your ${branch} background targeting ${roleTitle}, prioritize closing gaps in ${gapText}. Start with the highest-impact foundation course below, complete its hands-on lab, and then validate with a retake in the Assessment Centre.`,
        studyTip: `Dedicate 45 minutes daily to active implementation rather than passive video watching.`,
      },
    };
  }

  if (action === 'roadmap_generate') {
    const roleTitle = String(context.roleTitle ?? 'Target Role');
    const readiness = Number(context.overallReadiness ?? 50);
    const weakSkills = Array.isArray(context.weakSkills) ? context.weakSkills.map(String) : [];
    return {
      mode: 'fallback',
      data: {
        summary: `At ${readiness}% readiness for ${roleTitle}, focus Weeks 1–4 on ${weakSkills.slice(0, 2).join(' and ') || 'core fundamentals'}, Weeks 5–7 on practical portfolio projects, and Weeks 8–10 on reassessment and mock interviews.`,
        phaseFocus: [
          'Phase 1: Baseline diagnostics & prerequisite review',
          `Phase 2: Targeted upskilling in ${weakSkills[0] ?? 'core domain skills'}`,
          'Phase 3: Hands-on implementation & measurable benchmarks',
          'Phase 4: Reassessment & verified competency evidence',
          `Phase 5: ${roleTitle} mock technical & HR interviews`,
        ],
      },
    };
  }

  return {
    mode: 'fallback',
    data: {
      summary: 'Generated using deterministic INTERBRIDGE rules (GEMINI_API_KEY not configured on server).',
    },
  };
}

const ALLOWED_ACTIONS = new Set<GeminiActionPayload['action']>([
  'mock_interview',
  'interview_questions',
  'skill_gap_explain',
  'course_recommend',
  'roadmap_generate',
  'project_feedback',
]);

export async function handleGeminiRequest(
  payload: GeminiActionPayload,
  apiKey?: string
): Promise<GeminiResponse> {
  if (!payload || !ALLOWED_ACTIONS.has(payload.action)) {
    throw new Error('Unsupported Gemini action');
  }
  const safeContext: Record<string, unknown> =
    payload.context && typeof payload.context === 'object' && !Array.isArray(payload.context)
      ? payload.context
      : {};
  const normalizedPayload: GeminiActionPayload = {
    action: payload.action,
    context: safeContext,
  };

  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key || key === 'your-gemini-api-key') {
    return buildFallbackResponse(normalizedPayload);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: key });
    const model = 'gemini-2.5-flash';

    const systemPrompts: Record<GeminiActionPayload['action'], string> = {
      mock_interview:
        'You are an AI Principal Systems Interviewer for INTERBRIDGE. Given the role, domain, student profile, assessment results, and student answer, return strict JSON with keys: nextQuestion (string), topicTag (string), feedback ({ overallScore, technicalAccuracy, clarityStructure, edgeCaseDepth, strengthNote, improvementNote }). Scores are 0-100 integers.',
      interview_questions:
        'You are an AI Technical Interviewer for INTERBRIDGE. Given the student branch, selected domain, target role, and weak skills, generate 3 domain-specific technical interview questions. Return strict JSON with key: questions (array of { question: string, topicTag: string, difficulty: "Beginner" | "Intermediate" | "Advanced" }).',
      skill_gap_explain:
        'You are an engineering career diagnostician. Given the student profile, skill gap, and assessment scores, return strict JSON with keys: explanation (string), prerequisites (string[]), priorityAction (string).',
      course_recommend:
        'You are an engineering learning advisor. Given the student branch, domain, target role, assessment results, and matched courses, explain how to sequence these courses to close skill gaps. Do NOT invent or output any URLs. Return strict JSON with keys: rationale (string), studyTip (string).',
      roadmap_generate:
        'You are a career roadmap architect. Given the student profile, readiness score, target role, and skill gaps, generate personalized 5-phase guidance. Return strict JSON with keys: summary (string), phaseFocus (array of 5 concise strings, one per phase).',
      project_feedback:
        'Review the engineering project against a technical rubric. Return strict JSON with keys: overallScore (0-100), strengths (string[]), improvements (string[]), rubricNotes (string).',
    };

    const response = await ai.models.generateContent({
      model,
      contents: `${systemPrompts[payload.action]}\n\nContext:\n${JSON.stringify(payload.context)}`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text;
    if (!text) {
      return buildFallbackResponse(payload);
    }

    return {
      mode: 'gemini',
      model,
      data: JSON.parse(text),
    };
  } catch {
    return buildFallbackResponse(payload);
  }
}
