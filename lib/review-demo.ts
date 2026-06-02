"use client";

import type { GrowthMapRecord, MentorFeedback, NewcomerProfile } from "./types";
import { getDefaultMockPath, getGrowthPathByRole, mockMilestones } from "./mock-data";

export async function seedReviewDemoData() {
  const now = new Date().toISOString();
  const profile: NewcomerProfile & { id: string; createdAt: string; updatedAt: string } = {
    id: "review-demo-ai-pm",
    name: "评审 Demo - 张辰",
    roleDirection: "ai-product-manager",
    currentStage: "transfer",
    aiLevel: "proficient",
    currentConfusion: "collaboration",
    targetCapabilities: [
      "ai-tool-usage",
      "business-understanding",
      "project-delivery",
      "human-ai-collaboration",
      "cross-team-collaboration",
    ],
    goalIn90Days:
      "主导一个游戏 AI 能力从需求定义、Prompt 工作流、灰度验证到效果复盘的闭环，并沉淀可复用 PRD 与评测模板。",
    createdAt: now,
    updatedAt: now,
  };

  const basePath = getGrowthPathByRole(profile.roleDirection) || getDefaultMockPath();
  const growthPath = {
    ...basePath,
    id: "review-demo-growth-path",
    profile,
    generatedAt: now,
    source: "mock" as const,
  };

  const growthMap: GrowthMapRecord = {
    id: "review-demo-growth-map",
    profileId: profile.id,
    profileName: profile.name,
    milestones: mockMilestones.map((item, index) => ({
      ...item,
      id: item.id || `review-demo-milestone-${index + 1}`,
    })),
    createdAt: now,
    updatedAt: now,
  };

  const feedback: MentorFeedback = {
    id: "review-demo-feedback",
    newcomerId: profile.id,
    newcomerName: profile.name,
    content:
      "本周重点看 AI 能力边界、Prompt 评测指标和产品-算法-工程协作节奏。建议把灰度失败场景、人工兜底流程和下周最小交付物写进同一份复盘模板，便于 HR 观察组织共性短板。",
    createdAt: now,
    riskLevel: "medium",
    needsHRIntervention: false,
  };

  sessionStorage.setItem("newcomerProfile", JSON.stringify(profile));
  sessionStorage.setItem("growthPath", JSON.stringify(growthPath));
  sessionStorage.setItem("useMock", "true");
  localStorage.setItem("growthQuest.storageMode", "local");
  localStorage.setItem("growthQuest.profile", JSON.stringify(profile));
  localStorage.setItem("growthQuest.profilesList", JSON.stringify([profile]));
  localStorage.setItem(
    "growthQuest.plansList",
    JSON.stringify([{ ...growthPath, profileName: profile.name, createdAt: now, updatedAt: now }])
  );
  localStorage.setItem("growthQuest.growthMaps", JSON.stringify([growthMap]));
  localStorage.setItem("growthQuest.mentorFeedbacks", JSON.stringify([feedback]));

  return { profile, growthPath, growthMap, feedback };
}
