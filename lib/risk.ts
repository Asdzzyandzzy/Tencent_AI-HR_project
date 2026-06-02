import type { AbilityScore, MentorFeedback, NewcomerProfile, RiskAssessment } from "./types";

export function assessGrowthRisk(params: {
  profile: NewcomerProfile;
  completionRate?: number;
  mentorFeedbacks?: MentorFeedback[];
}): RiskAssessment {
  const { profile, completionRate = 0, mentorFeedbacks = [] } = params;
  const reasons: string[] = [];
  const suggestions: string[] = [];
  let score = 0;

  if (profile.aiLevel === "zero") {
    score += 25;
    reasons.push("AI基础为零，需要更密集的工具链入门支持。");
    suggestions.push("安排每日30分钟AI工具实操，并提供标准Prompt模板。");
  } else if (profile.aiLevel === "beginner") {
    score += 12;
    reasons.push("AI基础仍处于入门阶段，复杂任务需要导师校准。");
  }

  if (profile.currentConfusion === "output") {
    score += 25;
    reasons.push("当前最大困惑是“不知道如何产出”，容易出现学习多、交付弱。");
    suggestions.push("把下周任务缩小为一个可验收交付物，并明确样例与评价标准。");
  }

  if (profile.targetCapabilities.length >= 4) {
    score += 15;
    reasons.push("目标能力过多，90天内可能分散投入。");
    suggestions.push("优先锁定2项主能力，其余作为辅助观察指标。");
  }

  if (mentorFeedbacks.length === 0) {
    score += 15;
    reasons.push("暂无导师反馈记录，缺少外部校准信号。");
    suggestions.push("本周补一次1v1反馈，记录风险、行动项和HR是否需要介入。");
  }

  if (completionRate < 30) {
    score += 20;
    reasons.push("阶段完成率低于30%，进度存在明显滞后。");
    suggestions.push("拆分任务并降低并行度，优先完成一个最小可评审成果。");
  } else if (completionRate < 50) {
    score += 10;
    reasons.push("阶段完成率低于50%，需要关注节奏。");
  }

  const level = score >= 60 ? "high" : score >= 35 ? "medium" : "low";

  if (suggestions.length === 0) {
    suggestions.push("保持当前节奏，每周用交付物和导师检查问题做一次轻量校准。");
  }

  return {
    level,
    score,
    reasons: reasons.length ? reasons : ["当前画像、反馈和完成率未触发明显风险。"],
    suggestions,
  };
}

export function buildAbilityScores(profile: NewcomerProfile, completionRate = 0): AbilityScore[] {
  const aiBase = profile.aiLevel === "proficient" ? 78 : profile.aiLevel === "beginner" ? 58 : 38;
  const deliveryPenalty = profile.currentConfusion === "output" ? -18 : 0;
  const collaborationPenalty = profile.currentConfusion === "collaboration" ? -12 : 0;
  const businessPenalty = profile.currentConfusion === "business" ? -14 : 0;

  return [
    { capability: "AI工具链能力", score: clamp(aiBase + completionRate * 0.15) },
    { capability: "业务理解能力", score: clamp(58 + completionRate * 0.2 + businessPenalty) },
    { capability: "项目交付能力", score: clamp(55 + completionRate * 0.25 + deliveryPenalty) },
    { capability: "人机协作能力", score: clamp(aiBase - 5 + completionRate * 0.18 + collaborationPenalty) },
    { capability: "跨团队沟通能力", score: clamp(56 + completionRate * 0.16 + collaborationPenalty) },
  ];
}

function clamp(value: number) {
  return Math.max(20, Math.min(95, Math.round(value)));
}
