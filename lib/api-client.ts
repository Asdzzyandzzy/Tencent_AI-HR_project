import type { GrowthPath, GrowthTask, NewcomerProfile, StagePlan } from "./types";
import {
  aiLevelLabels,
  capabilityLabels,
  confusionLabels,
  getDefaultMockPath,
  getGrowthPathByRole,
  roleLabels,
  stageLabels,
} from "./mock-data";
import { adaptGrowthPathForProfile } from "./ai-engine";

const API_BASE_URL = "https://tokenhub.tencentmaas.com/v1/chat/completions";
const MODEL = process.env.NEXT_PUBLIC_AI_MODEL || "hy3-preview";
const AI_TIMEOUT_MS = 60000;
const AI_MAX_TOKENS = 8192;

function isMockMode(): boolean {
  if (typeof window === "undefined") return true;
  const runtimeMock = sessionStorage.getItem("useMock");
  return runtimeMock ? runtimeMock === "true" : process.env.NEXT_PUBLIC_USE_MOCK !== "false";
}

function getApiKey(): string {
  return process.env.NEXT_PUBLIC_MAAS_API_KEY || "";
}

function buildSystemPrompt(): string {
  return [
    "You are a senior talent development expert, AI product manager, and prompt engineer for a Tencent Games AI Native organization.",
    "Generate an enterprise-grade 30-60-90 day onboarding growth quest for a newcomer in the game industry.",
    "This must not be a generic training plan. It must be practical, judge-friendly, and useful for newcomer, mentor, and HR audiences.",
    "All human-facing content values must be written in Simplified Chinese.",
    "",
    "The plan must reflect:",
    "1. AI Native organization mindset: newcomers learn to co-create with AI, not just use AI tools.",
    "2. Game industry context: tasks must fit real game design, AI product, frontend engineering, or game operations work.",
    "3. 30-60-90 stages: day 30 = beginner village / cognition modeling, day 60 = collaboration dungeon / human-AI collaboration, day 90 = boss battle / independent delivery.",
    "4. Human-AI collaboration: explain what AI does, what humans judge, and how AI outputs are verified.",
    "5. Mentor coaching: every stage needs mentor check points and questions.",
    "6. HR visibility: every stage needs observable risk signals and evaluation criteria.",
    "7. Assessable deliverables: every stage needs concrete outputs, not only learning activities.",
    "",
    "Return strict JSON only. Do not return Markdown. Do not wrap JSON in a code block. Do not add explanatory text.",
    'The top-level JSON shape must be exactly: { "plan": [StagePlan, StagePlan, StagePlan] }',
    "",
    "Each StagePlan must contain these camelCase fields:",
    "stage: 30 | 60 | 90",
    "title: string",
    "subtitle: string",
    "positioning: string",
    "objective: string",
    "learningContent: string[]",
    "practiceTasks: string[]",
    "tasks: { id, title, description, type, duration, resources }[]",
    "aiTools: { name, description, useCase, difficulty }[]",
    "deliverables: { name, description, format }[]",
    "evaluationCriteria: string[]",
    "mentorCheckQuestions: { id, category, question }[]",
    "",
    "Use exactly three stages: 30, 60, and 90. Each array should contain at least three items.",
    "Allowed task.type values: learning, practice, checkpoint.",
    "Allowed aiTools.difficulty values: basic, intermediate, advanced.",
  ].join("\n");
}

function buildUserMessage(profile: NewcomerProfile): string {
  return [
    "Create the growth quest from this newcomer profile.",
    `Name: ${profile.name}`,
    `Role direction: ${roleLabels[profile.roleDirection] || profile.roleDirection}`,
    `Current stage: ${stageLabels[profile.currentStage] || profile.currentStage}`,
    `AI skill level: ${aiLevelLabels[profile.aiLevel] || profile.aiLevel}`,
    `Main confusion: ${confusionLabels[profile.currentConfusion] || profile.currentConfusion}`,
    `Target capabilities: ${profile.targetCapabilities.map((cap) => capabilityLabels[cap] || cap).join(", ")}`,
    `90-day goal: ${profile.goalIn90Days}`,
    "Remember: all content values in the returned JSON must be Simplified Chinese.",
  ].join("\n");
}

function parseJsonCandidate(candidate: string): unknown | null {
  const trimmed = candidate.trim().replace(/^\uFEFF/, "");
  const variants = [trimmed, trimmed.replace(/,(\s*[}\]])/g, "$1")];

  for (const variant of variants) {
    try {
      return JSON.parse(variant);
    } catch {
      // Try next variant.
    }
  }

  return null;
}

function extractBalancedJsonObject(text: string): string | null {
  const start = text.indexOf("{");
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === "\\") {
      escaped = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (char === "{") depth += 1;
    if (char === "}") depth -= 1;
    if (depth === 0) return text.slice(start, index + 1);
  }

  return null;
}

function findPlanArray(value: unknown): unknown[] | null {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const directKeys = ["plan", "growthPath", "growth_path", "stages", "stagePlans", "stagesPlan"];
  for (const key of directKeys) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }

  for (const nested of Object.values(record)) {
    const found = findPlanArray(nested);
    if (found) return found;
  }

  return null;
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (Array.isArray(value)) {
    const items = value.map((item) => String(item || "").trim()).filter(Boolean);
    if (items.length > 0) return items;
  }
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return fallback;
}

function normalizeTask(value: unknown, stage: 30 | 60 | 90, index: number): GrowthTask {
  if (typeof value === "string" && value.trim()) {
    return {
      id: `ai-stage-${stage}-task-${index + 1}`,
      title: value.trim(),
      description: "Complete this task with clear human-AI role splitting, validation evidence, and retrospective notes.",
      type: index === 0 ? "learning" : index >= 2 ? "checkpoint" : "practice",
      duration: "3-5 days",
      resources: [],
    };
  }

  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const type =
    record.type === "learning" || record.type === "practice" || record.type === "checkpoint"
      ? record.type
      : index === 0
      ? "learning"
      : index >= 2
      ? "checkpoint"
      : "practice";

  return {
    id: String(record.id || `ai-stage-${stage}-task-${index + 1}`),
    title: String(record.title || record.name || `Stage ${stage} task ${index + 1}`),
    description: String(record.description || record.detail || "Complete a human-AI collaboration task and record validation notes."),
    type,
    duration: String(record.duration || "3-5 days"),
    resources: asStringArray(record.resources, []),
  };
}

function normalizeStage(value: unknown, fallbackStage: 30 | 60 | 90): StagePlan {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const numericStage = Number(record.stage || record.day || fallbackStage);
  const stage = numericStage === 30 || numericStage === 60 || numericStage === 90 ? numericStage : fallbackStage;
  const fallbackTitle = stage === 30 ? "Day 30" : stage === 60 ? "Day 60" : "Day 90";
  const tasks = Array.isArray(record.tasks) ? record.tasks : [];
  const aiTools = Array.isArray(record.aiTools) ? record.aiTools : Array.isArray(record.ai_tools) ? record.ai_tools : [];
  const deliverables = Array.isArray(record.deliverables) ? record.deliverables : [];
  const mentorQuestions = Array.isArray(record.mentorCheckQuestions)
    ? record.mentorCheckQuestions
    : Array.isArray(record.mentor_check_questions)
    ? record.mentor_check_questions
    : [];

  return {
    stage,
    title: String(record.title || fallbackTitle),
    subtitle: String(record.subtitle || `Day ${stage === 30 ? "1-30" : stage === 60 ? "31-60" : "61-90"}`),
    positioning: String(record.positioning || "Build business understanding, AI workflow, and mentor collaboration rhythm."),
    objective: String(record.objective || record.goal || "Deliver an assessable human-AI collaboration outcome."),
    learningContent: asStringArray(record.learningContent || record.learning_content, [
      "Understand business goals, player experience indicators, and role-specific delivery boundaries.",
      "Learn human-AI task splitting, fact checking, and output traceability.",
      "Build reusable prompt templates and review checklists.",
    ]),
    practiceTasks: asStringArray(record.practiceTasks || record.practice_tasks, [
      "Complete one AI-assisted analysis with manual validation.",
      "Submit a staged deliverable and retrospective notes to the mentor.",
      "Turn reusable methods into a template.",
    ]),
    tasks: (tasks.length ? tasks : [{}, {}, {}]).map((task, index) => normalizeTask(task, stage, index)),
    aiTools: (aiTools.length ? aiTools : [{ name: "LLM" }, { name: "Role workflow tool" }, { name: "Evaluation tool" }]).map((tool, index) => {
      if (typeof tool === "string" && tool.trim()) {
        return {
          name: tool.trim(),
          description: "A human-AI collaboration tool for role-specific work.",
          useCase: "Support analysis, creation, validation, or retrospective work.",
          difficulty: index === 0 ? "basic" : index === 1 ? "intermediate" : "advanced",
        };
      }

      const item = tool && typeof tool === "object" ? (tool as Record<string, unknown>) : {};
      const difficulty =
        item.difficulty === "basic" || item.difficulty === "intermediate" || item.difficulty === "advanced"
          ? item.difficulty
          : index === 0
          ? "basic"
          : index === 1
          ? "intermediate"
          : "advanced";
      return {
        name: String(item.name || `AI tool ${index + 1}`),
        description: String(item.description || "A human-AI collaboration tool for role-specific work."),
        useCase: String(item.useCase || item.use_case || "Support analysis, creation, validation, or retrospective work."),
        difficulty,
      };
    }),
    deliverables: (deliverables.length ? deliverables : [{}, {}, {}]).map((deliverable, index) => {
      if (typeof deliverable === "string" && deliverable.trim()) {
        return {
          name: deliverable.trim(),
          description: "Include business judgment, AI usage trace, manual validation, and next-step suggestions.",
          format: "Structured document",
        };
      }

      const item = deliverable && typeof deliverable === "object" ? (deliverable as Record<string, unknown>) : {};
      return {
        name: String(item.name || `Deliverable ${index + 1}`),
        description: String(item.description || "Include business judgment, AI usage trace, manual validation, and next-step suggestions."),
        format: String(item.format || "Structured document"),
      };
    }),
    evaluationCriteria: asStringArray(record.evaluationCriteria || record.evaluation_criteria, [
      "Business fit: the output addresses a real game project objective.",
      "AI collaboration quality: the human-AI split and verification method are clear.",
      "Delivery completeness: assessable materials are submitted on time.",
      "Reusability: the method or template can be reused by mentors for the next newcomer.",
    ]),
    mentorCheckQuestions: (mentorQuestions.length ? mentorQuestions : [{}, {}, {}]).map((question, index) => {
      if (typeof question === "string" && question.trim()) {
        return {
          id: `ai-stage-${stage}-question-${index + 1}`,
          category: index === 0 ? "Business understanding" : index === 1 ? "Human-AI collaboration" : "Delivery review",
          question: question.trim(),
        };
      }

      const item = question && typeof question === "object" ? (question as Record<string, unknown>) : {};
      return {
        id: String(item.id || `ai-stage-${stage}-question-${index + 1}`),
        category: String(item.category || (index === 0 ? "Business understanding" : index === 1 ? "Human-AI collaboration" : "Delivery review")),
        question: String(item.question || "What is the most important human-AI collaboration output in this stage, and how did you verify it?"),
      };
    }),
  };
}

function normalizePlan(value: unknown): StagePlan[] | null {
  const planArray = findPlanArray(value);
  if (!planArray || planArray.length === 0) return null;

  const fallbacks: Array<30 | 60 | 90> = [30, 60, 90];
  const normalized = planArray.slice(0, 3).map((stage, index) => normalizeStage(stage, fallbacks[index] || 90));
  const existingStages = new Set(normalized.map((stage) => stage.stage));
  for (const fallback of fallbacks) {
    if (!existingStages.has(fallback)) normalized.push(normalizeStage({}, fallback));
  }

  return normalized.sort((a, b) => a.stage - b.stage).slice(0, 3);
}

export function safeParseAIJson(rawText: string): { plan?: StagePlan[] } | null {
  const candidates = [
    rawText,
    rawText.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1],
    extractBalancedJsonObject(rawText),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    const parsed = parseJsonCandidate(candidate);
    const plan = normalizePlan(parsed);
    if (plan?.length) return { plan };
  }

  return null;
}

async function callTokenHubAPI(profile: NewcomerProfile): Promise<StagePlan[]> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API key is not configured; local demo data is used.");
  }

  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserMessage(profile);
  console.log("[AI] request prompt", { model: MODEL, systemPrompt, userPrompt });

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const response = await fetch(API_BASE_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        stream: false,
        temperature: 0.2,
        max_tokens: AI_MAX_TOKENS,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unable to read error details");
      throw new Error(`API returned ${response.status}: ${errorText.slice(0, 120)}`);
    }

    const data = await response.json();
    const content: string = data.choices?.[0]?.message?.content || "";
    if (!content.trim()) {
      throw new Error("AI returned empty content");
    }

    const parsed = safeParseAIJson(content);
    if (parsed?.plan?.length) {
      return parsed.plan;
    }

    console.warn("[AI] Unparseable response preview:", content.slice(0, 500));
    throw new Error("AI response could not be parsed as growth path JSON");
  } catch (error) {
    const err = error as Error;
    if (err.name === "AbortError") {
      throw new Error(`AI request exceeded ${AI_TIMEOUT_MS / 1000} seconds; local demo data is used.`);
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

function mockPathFor(profile: NewcomerProfile): GrowthPath {
  const basePath = getGrowthPathByRole(profile.roleDirection) || getDefaultMockPath();
  return adaptGrowthPathForProfile(
    {
      ...basePath,
      id: `path-${Date.now()}`,
      profile: { ...profile },
      generatedAt: new Date().toISOString(),
      source: "mock",
    },
    profile
  );
}

export async function generateGrowthPath(profile: NewcomerProfile): Promise<GrowthPath> {
  if (isMockMode()) {
    return mockPathFor(profile);
  }

  try {
    const plan = await callTokenHubAPI(profile);
    return {
      id: `path-${Date.now()}`,
      profile: { ...profile },
      plan,
      generatedAt: new Date().toISOString(),
      source: "ai",
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    return {
      ...mockPathFor(profile),
      source: "ai",
      errorMessage: `AI generation failed: ${errMsg}`,
    };
  }
}
