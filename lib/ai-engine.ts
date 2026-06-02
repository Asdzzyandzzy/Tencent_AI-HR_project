import type {
  GrowthGamification,
  GrowthPath,
  HRCopilot,
  MentorCopilot,
  MentorFeedback,
  NewcomerProfile,
  NewcomerProgress,
  ProfileAnalysis,
  StagePlan,
} from "./types";
import { aiLevelLabels, capabilityLabels, confusionLabels, roleLabels } from "./mock-data";
import { assessGrowthRisk } from "./risk";

const aiLevelAdjustments = {
  zero: {
    prefix: "AI基础补给：",
    learning: "补齐通用大模型基础、Prompt结构、事实校验和安全边界。",
    practice: "先用低风险任务完成一次“AI输出-人工校验-交付复盘”闭环。",
  },
  beginner: {
    prefix: "AI协作提速：",
    learning: "建立岗位Prompt模板库，学习把AI输出转化为业务判断。",
    practice: "在真实任务中记录AI参与环节、人工判断依据和失败案例。",
  },
  proficient: {
    prefix: "AI Native进阶：",
    learning: "从单工具使用升级到工作流、智能体和评测指标设计。",
    practice: "把个人AI工作流沉淀为团队可复用模板或检查清单。",
  },
} as const;

export function analyzeProfile(profile: NewcomerProfile): ProfileAnalysis {
  const role = roleLabels[profile.roleDirection] || profile.roleDirection;
  const aiLevel = aiLevelLabels[profile.aiLevel] || profile.aiLevel;
  const confusion = confusionLabels[profile.currentConfusion] || profile.currentConfusion;
  const caps = profile.targetCapabilities.map((cap) => capabilityLabels[cap] || cap);

  return {
    strengths: [
      `目标岗位明确为${role}，便于匹配游戏项目中的真实任务。`,
      `90天目标已具备交付导向，可拆解为阶段性副本。`,
      profile.aiLevel === "proficient"
        ? "AI基础较好，适合承担工作流沉淀和模板化输出。"
        : `AI基础为${aiLevel}，适合通过标准工具链快速建立基本协作能力。`,
    ],
    weaknesses: [
      `当前最大困惑是${confusion}，需要在前30天设置明确样例和检查点。`,
      caps.length >= 4
        ? "目标能力覆盖较多，容易在90天内分散精力。"
        : "目标能力数量可控，但仍需要明确主能力和辅助能力。",
    ],
    opportunities: [
      `可围绕${role}构建岗位专属AI工具链，把学习任务直接绑定业务产出。`,
      "导师反馈和成长档案可形成持续校准，不再是一次性计划生成。",
    ],
    keyRisks: [
      profile.currentConfusion === "output"
        ? "如果缺少样例和验收标准，可能出现“学习很多但不知道交付什么”。"
        : "如果导师检查点不够具体，AI协作质量难以被及时校准。",
      profile.aiLevel === "zero"
        ? "AI基础低会拖慢真实项目参与节奏，需要先做工具链补给。"
        : "AI使用熟练度需要转化为可解释、可复核的业务产出。",
    ],
  };
}

export function adaptGrowthPathForProfile(path: GrowthPath, profile: NewcomerProfile): GrowthPath {
  const adjustment = aiLevelAdjustments[profile.aiLevel];
  const adaptedPlan = path.plan.map((stage) => adaptStage(stage, adjustment));

  return {
    ...path,
    profile: { ...profile },
    plan: adaptedPlan,
  };
}

function adaptStage(
  stage: StagePlan,
  adjustment: (typeof aiLevelAdjustments)[keyof typeof aiLevelAdjustments]
): StagePlan {
  return {
    ...stage,
    learningContent: [adjustment.learning, ...stage.learningContent],
    practiceTasks: [adjustment.practice, ...stage.practiceTasks],
    tasks: stage.tasks.map((task, index) =>
      index === 0
        ? {
            ...task,
            title: `${adjustment.prefix}${task.title}`,
            description: `${adjustment.learning}${task.description}`,
          }
        : task
    ),
  };
}

export function buildMentorCopilot(
  newcomer: NewcomerProgress,
  feedbacks: MentorFeedback[] = []
): MentorCopilot {
  const latestFeedback = feedbacks.find((item) => item.newcomerName === newcomer.name);
  const needsHR = newcomer.riskLevel === "high" || newcomer.progressPercent < 30;

  return {
    weeklyFocus: [
      ...newcomer.focusPoints.slice(0, 2),
      newcomer.progressPercent < 40 ? "将本周任务缩小为一个可验收交付物" : "推动新人把本周经验沉淀为模板",
    ],
    recommendedQuestions: [
      "本周你使用了哪些AI工具？分别解决了什么问题？",
      "哪些任务仍需要导师或跨团队帮助？",
      "最成功的人机协作案例是什么？你如何验证AI输出？",
      "下周你准备交付的最小成果是什么？",
    ],
    feedbackAdvice: latestFeedback
      ? `延续上次反馈：“${latestFeedback.content.slice(0, 36)}...”，本周重点检查行动项是否完成。`
      : newcomer.mentorFeedbackTemplate || "建议先记录一个具体产出、一个风险点和一个下周行动项。",
    needsHRIntervention: needsHR,
  };
}

export function buildHRCopilot(newcomers: NewcomerProgress[]): HRCopilot {
  const highRisk = newcomers.filter((item) => item.riskLevel === "high");
  const lowProgressRoles = newcomers.filter((item) => item.progressPercent < 40).map((item) => item.role);
  const uniqueLowRoles = Array.from(new Set(lowProgressRoles));

  return {
    orgRisks: [
      highRisk.length > 0
        ? `${highRisk.length}名新人处于高风险，需要HR与导师共建干预动作。`
        : "当前高风险人数可控，但仍需保持30天节点校准。",
      uniqueLowRoles.length > 0
        ? `${uniqueLowRoles.join("、")}岗位进度偏慢，可能缺少岗位化样例。`
        : "各岗位进度分布较均衡。",
    ],
    capabilityGaps: [
      "Prompt工程能力偏弱，主要表现为不会拆任务、不会验证AI输出。",
      "AI工具链掌握不均衡，工程岗位较快，策划和运营更依赖模板库。",
      "项目交付能力需要通过Boss战成果进行统一验收。",
    ],
    trainingSuggestions: [
      "增加Prompt工程专项训练营：任务拆解、上下文提供、输出校验、复盘沉淀。",
      "为游戏策划和运营建立案例库：玩法拆解、活动复盘、玩家反馈聚类。",
      "建立导师反馈SOP：每周记录风险原因、下周行动项、是否需要HR介入。",
    ],
  };
}

export function buildGrowthGamification(profile: NewcomerProfile, completionRate: number): GrowthGamification {
  const risk = assessGrowthRisk({ profile, completionRate, mentorFeedbacks: [] });
  const experience = Math.max(80, Math.round(120 + completionRate * 8 + profile.targetCapabilities.length * 30 - risk.score));
  const badges = ["AI Native Explorer"];

  if (profile.aiLevel !== "zero") badges.push("Prompt Apprentice");
  if (completionRate >= 35 || profile.targetCapabilities.includes("human-ai-collaboration")) badges.push("AI Collaborator");
  if (completionRate >= 60 || profile.targetCapabilities.includes("project-delivery")) badges.push("Project Driver");

  return {
    level: experience >= 720 ? "L3 独立交付者" : experience >= 420 ? "L2 协作推进者" : "L1 认知建模者",
    experience,
    nextLevelExperience: experience >= 720 ? 1000 : experience >= 420 ? 720 : 420,
    badges,
    currentStageName: completionRate >= 67 ? "Boss战 / 独立产出期" : completionRate >= 34 ? "协作副本 / 人机协同期" : "新手村 / 认知建模期",
    nextUnlockCondition:
      completionRate >= 67
        ? "提交独立AI协作项目、复盘报告和优化建议。"
        : completionRate >= 34
        ? "完成真实项目中期交付，并通过导师阶段评审。"
        : "完成首个AI协作任务、工具链配置和30天认知复盘。",
  };
}

export function buildGrowthStoryline(params: {
  profile: NewcomerProfile;
  latestPlan?: GrowthPath;
  feedbacks: MentorFeedback[];
}) {
  const { profile, latestPlan, feedbacks } = params;
  const risk = assessGrowthRisk({ profile, completionRate: latestPlan ? 12 : 0, mentorFeedbacks: feedbacks });
  const baseDate = latestPlan?.generatedAt || new Date().toISOString();

  return [
    {
      date: new Date(baseDate).toLocaleDateString("zh-CN"),
      title: "角色建档",
      detail: `${roleLabels[profile.roleDirection]}新人完成画像，当前困惑为${confusionLabels[profile.currentConfusion]}。`,
      type: "画像",
    },
    {
      date: new Date(baseDate).toLocaleDateString("zh-CN"),
      title: "新手村开启",
      detail: "系统生成30天认知建模任务，优先校准业务理解、AI工具链和首个交付物。",
      type: "阶段",
    },
    {
      date: new Date().toLocaleDateString("zh-CN"),
      title: "风险校准",
      detail: `当前风险分为${risk.score}，主要原因：${risk.reasons[0]}`,
      type: "风险",
    },
    ...feedbacks.slice(0, 3).map((item) => ({
      date: new Date(item.createdAt).toLocaleDateString("zh-CN"),
      title: item.needsHRIntervention ? "导师反馈：建议HR介入" : "导师反馈沉淀",
      detail: item.content.slice(0, 72),
      type: "反馈",
    })),
  ];
}
