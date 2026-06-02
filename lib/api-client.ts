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

function isMockMode(): boolean {
  if (typeof window === "undefined") return true;
  const runtimeMock = sessionStorage.getItem("useMock");
  return runtimeMock ? runtimeMock === "true" : process.env.NEXT_PUBLIC_USE_MOCK !== "false";
}

function getApiKey(): string {
  return process.env.NEXT_PUBLIC_MAAS_API_KEY || "";
}

function buildSystemPrompt(): string {
  return `你是AI Native游戏组织的人才发展专家和Prompt工程专家。请生成一份企业级「成长副本 Growth Quest」AI成长分析结果。

必须体现：
1. 30天：新手村 / 认知建模期，理解业务、熟悉AI工具链、完成基础协作任务。
2. 60天：协作副本 / 人机协同期，参与真实项目，使用AI完成分析、创意、原型、代码或运营任务。
3. 90天：Boss战 / 独立产出期，独立完成可评估AI协作项目，并形成复盘与优化建议。
4. 每阶段必须包含 positioning、objective、learningContent、practiceTasks、tasks、aiTools、deliverables、evaluationCriteria、mentorCheckQuestions。
5. 内容必须贴合游戏行业岗位，不要写成通用学习计划。
6. 不同AI基础要体现差异：零基础重工具补给，入门重真实协作，熟练重工作流/评测/模板沉淀。
7. 输出内容应支持新人、导师、HR三方理解，但JSON内只返回成长路径plan，画像分析和风险引擎由系统本地可解释逻辑计算。

严格返回JSON：{ "plan": StagePlan[] }。`;
}

function buildUserMessage(profile: NewcomerProfile): string {
  return `新人画像：
姓名：${profile.name}
岗位方向：${roleLabels[profile.roleDirection] || profile.roleDirection}
当前身份：${stageLabels[profile.currentStage] || profile.currentStage}
AI基础：${aiLevelLabels[profile.aiLevel] || profile.aiLevel}
当前最大困惑：${confusionLabels[profile.currentConfusion] || profile.currentConfusion}
目标能力：${profile.targetCapabilities.map((c) => capabilityLabels[c] || c).join("、")}
90天目标：${profile.goalIn90Days}`;
}

async function callTokenHubAPI(profile: NewcomerProfile): Promise<StagePlan[]> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API Key 未配置，请检查环境变量 NEXT_PUBLIC_MAAS_API_KEY。");
  }

  console.log("[AI] 🔄 正在连接 TokenHub API...");
  console.log("[AI] 模型:", MODEL);

  let response: Response;
  try {
    response = await fetch(API_BASE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: buildSystemPrompt() },
          { role: "user", content: buildUserMessage(profile) },
        ],
        stream: false,
      }),
    });
  } catch (fetchError) {
    const msg = (fetchError as Error).message;
    console.error("[AI] ❌ 网络请求失败:", msg);
    throw new Error(`网络请求失败：${msg.includes("Failed to fetch") ? "可能是 CORS 跨域限制或网络不通" : msg}`);
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "无法读取错误详情");
    console.error(`[AI] ❌ API 返回错误 ${response.status}:`, errorText.slice(0, 300));
    throw new Error(`API 返回错误 ${response.status}：${errorText.slice(0, 100)}`);
  }

  const data = await response.json();
  console.log("[AI] 📦 API 原始响应:", JSON.stringify(data).slice(0, 500));

  const content: string = data.choices?.[0]?.message?.content || "";
  if (!content.trim()) {
    console.error("[AI] ❌ AI 返回了空内容");
    throw new Error("AI 模型返回了空内容，可能模型暂不可用。");
  }

  console.log("[AI] 📝 AI 返回内容长度:", content.length, "字符");

  // 尝试多种方式提取 JSON
  let parsed: { plan?: StagePlan[] } | null = null;

  // 方式1：直接解析整个内容
  try {
    parsed = JSON.parse(content);
    if (parsed?.plan?.length) {
      console.log("[AI] ✅ 方式1（直接解析）成功，plan 长度:", parsed.plan.length);
      return parsed.plan;
    }
  } catch {
    // 继续尝试
  }

  // 方式2：提取 JSON 代码块 ```json ... ```
  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    try {
      parsed = JSON.parse(codeBlockMatch[1]);
      if (parsed?.plan?.length) {
        console.log("[AI] ✅ 方式2（代码块）成功，plan 长度:", parsed.plan.length);
        return parsed.plan;
      }
    } catch {
      // 继续尝试
    }
  }

  // 方式3：正则提取最外层 {...}
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      parsed = JSON.parse(jsonMatch[0]);
      if (parsed?.plan?.length) {
        console.log("[AI] ✅ 方式3（正则提取）成功，plan 长度:", parsed.plan.length);
        return parsed.plan;
      }
    } catch (e) {
      console.warn("[AI] ⚠️ 方式3 JSON 解析失败:", (e as Error).message);
    }
  }

  // 方式4：尝试修复常见 JSON 问题（尾部逗号、未闭合括号等）
  if (jsonMatch) {
    try {
      let fixed = jsonMatch[0]
        .replace(/,(\s*[}\]])/g, "$1")  // 移除尾部逗号
        .replace(/:\s*"([^"]*?)"/g, ': "$1"'); // 确保引号正确
      parsed = JSON.parse(fixed);
      if (parsed?.plan?.length) {
        console.log("[AI] ✅ 方式4（修复JSON）成功，plan 长度:", parsed.plan.length);
        return parsed.plan;
      }
    } catch {
      // 最后的努力失败
    }
  }

  console.error("[AI] ❌ 无法从 AI 返回中提取有效的 plan 数据");
  console.error("[AI] 原始内容前500字符:", content.slice(0, 500));
  throw new Error("AI 返回了内容但无法解析为成长计划格式，已回退 Mock 数据。");
}

function mockPathFor(profile: NewcomerProfile): GrowthPath {
  const basePath = getGrowthPathByRole(profile.roleDirection) || getDefaultMockPath();
  return adaptGrowthPathForProfile({
    ...basePath,
    id: `path-${Date.now()}`,
    profile: { ...profile },
    generatedAt: new Date().toISOString(),
    source: "mock",
  }, profile);
}

export async function generateGrowthPath(profile: NewcomerProfile): Promise<GrowthPath> {
  if (isMockMode()) {
    console.log("[AI] Mock 模式，使用内置数据");
    return mockPathFor(profile);
  }

  console.log("[AI] 🤖 正在调用 AI 模型生成成长路径...");
  try {
    const plan = await callTokenHubAPI(profile);
    if (!plan || !plan.length) {
      console.warn("[AI] ⚠️ AI 返回空结果，回退 Mock");
      return {
        ...mockPathFor(profile),
        source: "ai",
        errorMessage: "AI 返回了空计划，已使用 Mock 数据替代。",
      };
    }
    console.log(`[AI] ✅ AI 生成成功，共 ${plan.length} 个阶段`);
    return {
      id: `path-${Date.now()}`,
      profile: { ...profile },
      plan,
      generatedAt: new Date().toISOString(),
      source: "ai",
    };
  } catch (error) {
    const errMsg = (error as Error).message;
    console.warn("[AI] ❌ 调用失败，回退Mock数据：", errMsg);
    return {
      ...mockPathFor(profile),
      source: "ai",
      errorMessage: `AI 生成失败：${errMsg}`,
    };
  }
}
