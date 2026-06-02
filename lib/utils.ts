import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function generateMarkdown(
  data: import("./types").GrowthPath
): string {
  const roleLabels: Record<string, string> = {
    "game-designer": "游戏策划",
    "ai-product-manager": "AI产品经理",
    "frontend-engineer": "前端工程师",
    "backend-engineer": "后端工程师",
    "game-operator": "游戏运营",
    "art-collaboration": "美术协同岗位",
  };
  const stageLabels: Record<string, string> = {
    "fresh-graduate": "校招新人",
    intern: "实习生",
    transfer: "转岗员工",
  };
  const aiLabels: Record<string, string> = {
    zero: "零基础",
    beginner: "入门",
    proficient: "熟练",
  };
  const capLabels: Record<string, string> = {
    "ai-tool-usage": "AI工具链",
    "business-understanding": "业务理解",
    "project-delivery": "项目交付",
    "human-ai-collaboration": "人机协作",
    "cross-team-collaboration": "跨团队沟通",
  };
  const confusionLabels: Record<string, string> = {
    business: "不懂业务",
    tools: "不懂工具",
    collaboration: "不懂协作",
    output: "不知道如何产出",
  };

  const typeLabels: Record<string, string> = {
    learning: "📚 学习",
    practice: "🔧 实践",
    checkpoint: "✅ 检查点",
  };

  const difficultyLabels: Record<string, string> = {
    basic: "基础",
    intermediate: "进阶",
    advanced: "高级",
  };

  let md = `# 🎯 成长副本 - 个人成长计划

## 👤 个人画像

| 字段 | 内容 |
|------|------|
| 姓名 | ${data.profile.name} |
| 岗位方向 | ${roleLabels[data.profile.roleDirection] || data.profile.roleDirection} |
| 当前阶段 | ${stageLabels[data.profile.currentStage] || data.profile.currentStage} |
| AI基础 | ${aiLabels[data.profile.aiLevel] || data.profile.aiLevel} |
| 当前最大困惑 | ${confusionLabels[data.profile.currentConfusion] || data.profile.currentConfusion} |
| 目标能力 | ${data.profile.targetCapabilities.map((c) => capLabels[c] || c).join("、")} |
| 90天目标 | ${data.profile.goalIn90Days} |

> 生成时间：${formatDate(data.generatedAt)}
> 数据来源：${data.source === "mock" ? "Mock 数据" : "AI 生成"}

---

`;

  for (const stage of data.plan) {
    md += `## 📅 ${stage.stage}天 - ${stage.title}

> ${stage.subtitle}

### 阶段定位
${stage.positioning}

### 🎯 阶段目标
${stage.objective}

### 学习内容
${(stage.learningContent || []).map((item) => `- ${item}`).join("\n")}

### AI工具训练 / 实战任务
${(stage.practiceTasks || []).map((item) => `- ${item}`).join("\n")}

### 📋 任务清单

| # | 任务 | 类型 | 说明 | 时长 |
|---|------|------|------|------|
`;
    stage.tasks.forEach((task, idx) => {
      md += `| ${idx + 1} | ${task.title} | ${typeLabels[task.type] || task.type} | ${task.description} | ${task.duration} |\n`;
    });

    md += `
### 🤖 推荐AI工具

| 工具 | 说明 | 用途 | 难度 |
|------|------|------|------|
`;
    stage.aiTools.forEach((tool) => {
      md += `| ${tool.name} | ${tool.description} | ${tool.useCase} | ${difficultyLabels[tool.difficulty] || tool.difficulty} |\n`;
    });

    md += `
### 📦 交付物

`;
    stage.deliverables.forEach((d) => {
      md += `- **${d.name}**：${d.description}（格式：${d.format}）\n`;
    });

    md += `
### 📊 评价标准

`;
    stage.evaluationCriteria.forEach((c, idx) => {
      md += `${idx + 1}. ${c}\n`;
    });

    md += `
### ❓ 导师检查问题

`;
    stage.mentorCheckQuestions.forEach((q) => {
      md += `- [${q.category}] ${q.question}\n`;
    });

    md += `\n---\n\n`;
  }

  md += `## 📝 备注

本成长计划由成长副本（Growth Quest）系统生成，旨在帮助AI Native组织新人在90天内完成从认知适应到独立产出的转变。
如有任何问题，请与导师或HR沟通调整。

---\n`;

  return md;
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function downloadAsFile(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
