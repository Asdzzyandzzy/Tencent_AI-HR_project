import type { GrowthPath, NewcomerProfile, StagePlan } from "./types";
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
    "你是 AI Native 游戏组织的人才发展专家、AI 产品经理和 Prompt 工程专家。",
    "请为腾讯游戏行业新人生成企业级 30-60-90 天成长副本 Growth Quest。",
    "必须体现 AI Native 组织、人机协作、游戏行业岗位差异、导师带教、HR 可观察风险和可评估交付物。",
    "阶段要求：30 天为新手村/认知建模期，60 天为协作副本/人机协同期，90 天为 Boss 战/独立产出期。",
    "每个阶段必须包含 stage、title、subtitle、positioning、objective、learningContent、practiceTasks、tasks、aiTools、deliverables、evaluationCriteria、mentorCheckQuestions。",
    "tasks 每项包含 id、title、description、type、duration、resources；aiTools 每项包含 name、description、useCase、difficulty；deliverables 每项包含 name、description、format。",
    "内容必须贴合具体岗位，不要写成通用培训计划。不同 AI 基础要体现差异：零基础重工具补给，入门重真实协作，熟练重工作流/评测/模板沉淀。",
    "只返回严格 JSON，不要 Markdown，不要代码块，不要解释文字。JSON 顶层结构必须是 { \"plan\": StagePlan[] }。",
  ].join("\n");
}

function buildUserMessage(profile: NewcomerProfile): string {
  return [
    "新人画像：",
    `姓名：${profile.name}`,
    `岗位方向：${roleLabels[profile.roleDirection] || profile.roleDirection}`,
    `当前身份：${stageLabels[profile.currentStage] || profile.currentStage}`,
    `AI 基础：${aiLevelLabels[profile.aiLevel] || profile.aiLevel}`,
    `当前最大困惑：${confusionLabels[profile.currentConfusion] || profile.currentConfusion}`,
    `目标能力：${profile.targetCapabilities.map((c) => capabilityLabels[c] || c).join("、")}`,
    `90 天目标：${profile.goalIn90Days}`,
  ].join("\n");
}

function hasUsablePlan(value: unknown): value is { plan: StagePlan[] } {
  return Boolean(
    value &&
      typeof value === "object" &&
      Array.isArray((value as { plan?: unknown }).plan) &&
      (value as { plan: unknown[] }).plan.length > 0
  );
}

export function safeParseAIJson(rawText: string): { plan?: StagePlan[] } | null {
  const candidates = [
    rawText,
    rawText.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1],
    rawText.match(/\{[\s\S]*\}/)?.[0],
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    const normalized = candidate.trim().replace(/^\uFEFF/, "");
    const variants = [
      normalized,
      normalized.replace(/,(\s*[}\]])/g, "$1"),
    ];

    for (const variant of variants) {
      try {
        const parsed = JSON.parse(variant);
        if (hasUsablePlan(parsed)) return parsed;
      } catch {
        // Try the next variant.
      }
    }
  }

  return null;
}

async function callTokenHubAPI(profile: NewcomerProfile): Promise<StagePlan[]> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API Key 未配置，已使用本地 Demo 数据兜底。");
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
        temperature: 0.35,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "无法读取错误详情");
      throw new Error(`API 返回 ${response.status}: ${errorText.slice(0, 120)}`);
    }

    const data = await response.json();
    const content: string = data.choices?.[0]?.message?.content || "";
    if (!content.trim()) {
      throw new Error("AI 返回空内容");
    }

    const parsed = safeParseAIJson(content);
    if (parsed?.plan?.length) {
      return parsed.plan;
    }

    throw new Error("AI 返回内容无法解析为成长路径 JSON");
  } catch (error) {
    const err = error as Error;
    if (err.name === "AbortError") {
      throw new Error(`AI 请求超过 ${AI_TIMEOUT_MS / 1000} 秒，已使用本地 Demo 数据兜底。`);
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
      errorMessage: `AI 生成失败：${errMsg}`,
    };
  }
}
