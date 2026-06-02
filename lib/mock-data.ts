import type {
  GrowthPath,
  HRDashboardData,
  Milestone,
  NewcomerProgress,
  NewcomerProfile,
  SolutionDoc,
  StagePlan,
} from "./types";

export const roleLabels: Record<string, string> = {
  "game-designer": "游戏策划",
  "ai-product-manager": "AI产品经理",
  "frontend-engineer": "前端工程师",
  "backend-engineer": "后端工程师",
  "game-operator": "游戏运营",
  "art-collaboration": "美术协同岗位",
};

export const stageLabels: Record<string, string> = {
  "fresh-graduate": "校招新人",
  intern: "实习生",
  transfer: "转岗员工",
};

export const aiLevelLabels: Record<string, string> = {
  zero: "零基础",
  beginner: "入门",
  proficient: "熟练",
};

export const confusionLabels: Record<string, string> = {
  business: "不懂业务",
  tools: "不懂工具",
  collaboration: "不懂协作",
  output: "不知道如何产出",
};

export const capabilityLabels: Record<string, string> = {
  "ai-tool-usage": "AI工具链",
  "business-understanding": "业务理解",
  "project-delivery": "项目交付",
  "human-ai-collaboration": "人机协作",
  "cross-team-collaboration": "跨团队沟通",
};

export const riskLevelConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  low: { label: "低风险", color: "text-emerald-700", bgColor: "bg-emerald-50" },
  medium: { label: "中风险", color: "text-amber-700", bgColor: "bg-amber-50" },
  high: { label: "高风险", color: "text-red-700", bgColor: "bg-red-50" },
};

const defaultProfiles: Record<string, NewcomerProfile> = {
  "game-designer": {
    name: "王五",
    roleDirection: "game-designer",
    currentStage: "fresh-graduate",
    aiLevel: "beginner",
    currentConfusion: "business",
    targetCapabilities: ["business-understanding", "ai-tool-usage", "human-ai-collaboration"],
    goalIn90Days: "独立完成一个AI辅助的玩法系统方案，并交付可评审的规则、数值和验证Demo。",
  },
  "ai-product-manager": {
    name: "张三",
    roleDirection: "ai-product-manager",
    currentStage: "transfer",
    aiLevel: "proficient",
    currentConfusion: "collaboration",
    targetCapabilities: ["ai-tool-usage", "project-delivery", "human-ai-collaboration"],
    goalIn90Days: "主导一个游戏AI能力从需求定义到灰度验证的闭环，并沉淀可复用PRD模板。",
  },
  "frontend-engineer": {
    name: "李四",
    roleDirection: "frontend-engineer",
    currentStage: "fresh-graduate",
    aiLevel: "beginner",
    currentConfusion: "tools",
    targetCapabilities: ["ai-tool-usage", "project-delivery", "cross-team-collaboration"],
    goalIn90Days: "独立交付一个AI增强的运营或编辑器前端模块，并通过代码评审与体验验收。",
  },
  "game-operator": {
    name: "赵六",
    roleDirection: "game-operator",
    currentStage: "intern",
    aiLevel: "zero",
    currentConfusion: "output",
    targetCapabilities: ["business-understanding", "ai-tool-usage", "project-delivery"],
    goalIn90Days: "能够用AI完成活动分析、玩家分层和运营方案迭代，形成一份可上线的活动复盘。",
  },
};

const roleContent = {
  "game-designer": {
    business: "玩法循环、数值平衡、关卡体验、玩家动机和商业化约束",
    tools: ["ChatGPT/Claude", "Midjourney/Scenario", "Unity/UE 蓝图助手"],
    day30: ["拆解3款竞品核心循环", "用AI生成玩法假设并人工校准", "完成一页玩法验证说明"],
    day60: ["参与真实玩法模块评审", "用AI辅助产出数值表和关卡草图", "组织一次跨策划/美术/程序方案对齐"],
    day90: ["交付完整GDD", "完成可玩Demo或交互原型", "沉淀AI辅助玩法设计检查清单"],
  },
  "ai-product-manager": {
    business: "游戏AI能力边界、玩家体验指标、模型效果验收和灰度发布机制",
    tools: ["腾讯元器/智能体平台", "Claude/ChatGPT", "LangSmith/LangFuse"],
    day30: ["梳理游戏AI场景地图", "完成AI能力边界评估", "输出首版AI功能PRD"],
    day60: ["主导一个小型AI功能方案评审", "定义Prompt与评测指标", "建立产品-算法-工程协作SOP"],
    day90: ["完成AI功能灰度方案", "交付效果评估报告", "沉淀AI产品需求模板"],
  },
  "frontend-engineer": {
    business: "游戏运营后台、编辑器体验、数据可视化和AI生成内容审核链路",
    tools: ["Cursor", "GitHub Copilot", "v0/Bolt"],
    day30: ["阅读核心前端模块", "配置AI编码工作流", "完成一个低风险组件改造"],
    day60: ["参与真实需求开发", "用AI生成测试和边界用例", "交付一个运营工具交互原型"],
    day90: ["独立交付AI增强前端模块", "完成性能和可用性复盘", "沉淀AI代码Review清单"],
  },
  "game-operator": {
    business: "玩家分层、活动节奏、留存转化、社区舆情和版本运营复盘",
    tools: ["ChatGPT/Claude", "腾讯文档智能助手", "BI + AI分析助手"],
    day30: ["理解目标游戏核心指标", "用AI拆解活动案例", "完成首份玩家反馈摘要"],
    day60: ["参与一次版本活动运营", "用AI完成玩家分层与素材A/B假设", "输出活动中期调整建议"],
    day90: ["独立设计一轮小型运营活动", "完成数据复盘与改进建议", "沉淀AI运营分析模板"],
  },
} as const;

function stage(
  role: keyof typeof roleContent,
  stageNo: 30 | 60 | 90,
  title: string,
  positioning: string,
  objective: string,
  taskSeeds: readonly string[]
): StagePlan {
  const content = roleContent[role];
  const stageKey = stageNo === 30 ? "day30" : stageNo === 60 ? "day60" : "day90";
  return {
    stage: stageNo,
    title,
    subtitle: stageNo === 30 ? "Day 1-30" : stageNo === 60 ? "Day 31-60" : "Day 61-90",
    positioning,
    objective,
    learningContent: [
      `理解${content.business}`,
      "学习AI Native组织中的人机分工、事实校验和产出留痕方法",
      "掌握岗位相关的AI工具链、Prompt模板和安全使用边界",
    ],
    practiceTasks: [...content[stageKey]],
    tasks: taskSeeds.map((seed, index) => ({
      id: `${role}-${stageNo}-${index + 1}`,
      title: seed,
      description:
        index < 2
          ? `围绕${content.business}完成结构化学习，并把AI输出与业务事实进行交叉验证。`
          : `在导师约束下完成真实工作产出，记录AI参与环节、人工判断和复盘结论。`,
      type: index < 2 ? "learning" : index === taskSeeds.length - 1 ? "checkpoint" : "practice",
      duration: index === taskSeeds.length - 1 ? "2天" : index < 2 ? "4天" : "6天",
      resources: index < 2 ? ["岗位知识库", "AI工具链手册", "优秀案例库"] : undefined,
    })),
    aiTools: content.tools.map((tool, index) => ({
      name: tool,
      description: index === 0 ? "通用大模型或岗位主力AI工具" : "用于提升专项产出效率的AI协作工具",
      useCase: content[stageKey][Math.min(index, content[stageKey].length - 1)],
      difficulty: index === 0 ? "basic" : index === 1 ? "intermediate" : "advanced",
    })),
    deliverables: content[stageKey].map((item, index) => ({
      name: item,
      description: "要求包含业务判断、AI使用过程、人工校验记录和下一步建议。",
      format: index === 0 ? "结构化文档" : index === 1 ? "原型/表格/报告" : "复盘清单",
    })),
    evaluationCriteria: [
      "业务贴合度：产出是否回应真实游戏项目目标，而非泛化学习笔记。",
      "AI协作质量：是否清楚说明AI负责什么、人负责什么、如何验证结果。",
      "交付完整度：是否按时提交可评审材料，并包含数据、案例或原型证据。",
      "可复用性：方法、模板或检查清单是否能被导师复制到下一位新人带教。",
    ],
    mentorCheckQuestions: [
      {
        id: `${role}-${stageNo}-q1`,
        category: "业务理解",
        question: `这个阶段你对${content.business}的关键判断是什么？依据来自哪里？`,
      },
      {
        id: `${role}-${stageNo}-q2`,
        category: "人机协作",
        question: "哪些环节由AI提高了效率？哪些结论必须由你或专家人工校验？",
      },
      {
        id: `${role}-${stageNo}-q3`,
        category: "交付复盘",
        question: "如果下周重做一次，你会调整哪一个Prompt、流程或协作节点？",
      },
    ],
  };
}

function buildPath(role: keyof typeof roleContent): GrowthPath {
  return {
    id: `mock-${role}`,
    profile: defaultProfiles[role],
    plan: [
      stage(role, 30, "新手村 / 认知建模期", "建立游戏业务、AI工具链与团队协作的共同语言。", "理解业务、熟悉AI工具链、完成基础协作任务。", [
        "组织与项目地图学习",
        "岗位AI工具链配置",
        "竞品/案例拆解",
        "首个AI协作小任务",
        "30天认知复盘",
      ]),
      stage(role, 60, "协作副本 / 人机协同期", "进入真实项目，在导师约束下练习AI辅助分析、创意、原型、代码或运营任务。", "参与真实项目，使用AI完成分析、创意、原型、代码或运营任务。", [
        "真实需求参与",
        "人机协作SOP演练",
        "跨角色方案对齐",
        "中期产出评审",
        "60天能力校准",
      ]),
      stage(role, 90, "Boss战 / 独立产出期", "围绕一个可评估业务问题完成端到端交付，并输出复盘与优化建议。", "独立完成一个可评估的AI协作项目，并形成复盘与优化建议。", [
        "独立项目立项",
        "端到端执行",
        "效果评估与迭代",
        "团队成果展示",
        "90天终期评审",
      ]),
    ],
    generatedAt: "2026-05-30T09:00:00.000Z",
    source: "mock",
  };
}

export const mockGrowthPaths: Record<string, GrowthPath> = {
  "game-designer": buildPath("game-designer"),
  "ai-product-manager": buildPath("ai-product-manager"),
  "frontend-engineer": buildPath("frontend-engineer"),
  "game-operator": buildPath("game-operator"),
};

export const mockMilestones: Milestone[] = [
  { day: 1, title: "进入新手村", description: "完成入职、项目背景、AI工具账号和安全规范配置。", type: "onboarding", status: "completed", deliverables: ["入职清单", "AI工具配置记录"] },
  { day: 7, title: "工具链首通", description: "完成一次AI辅助资料整理或代码/方案阅读，形成可追溯输出。", type: "learning", status: "completed", deliverables: ["AI协作笔记"] },
  { day: 15, title: "基础协作任务", description: "在导师给定边界内完成一个真实小任务，并记录人机分工。", type: "practice", status: "in-progress", deliverables: ["任务产出", "协作复盘"] },
  { day: 30, title: "新手村结算", description: "完成认知建模期复盘，校准90天目标与风险点。", type: "review", status: "upcoming", deliverables: ["30天复盘", "导师反馈"] },
  { day: 60, title: "协作副本结算", description: "完成真实项目阶段产出，验证AI工具链是否能稳定支撑业务交付。", type: "review", status: "upcoming", deliverables: ["中期报告", "SOP草案"] },
  { day: 90, title: "Boss战交付", description: "提交独立AI协作项目成果、效果评估和后续优化建议。", type: "delivery", status: "upcoming", deliverables: ["项目交付物", "终期复盘", "能力评估"] },
];

export const mockNewcomerProgressList: NewcomerProgress[] = [
  {
    id: "nc-001",
    name: "张三",
    role: "AI产品经理",
    avatar: "张",
    currentDay: 46,
    totalTasks: 15,
    completedTasks: 8,
    progressPercent: 53,
    riskLevel: "low",
    focusPoints: ["AI功能验收指标定义", "产品-算法-工程协作节奏", "灰度失败时的Fallback方案"],
    mentorAdvice: "已能把AI能力和玩家体验指标连接起来，本周建议让他主导一次小型方案评审，训练不确定性决策。",
    oneOnOneTopics: ["AI能力边界如何写进PRD", "模型效果不稳定时如何设计兜底", "如何沉淀产品模板"],
    mentorFeedbackTemplate: "张三，本周你在AI功能指标拆解上进步明显。下一步请把灰度失败场景和人工兜底流程补齐，我们下次1v1重点看评测闭环。",
    lastCheckIn: "2026-05-24",
    aiToolMastery: [
      { tool: "腾讯元器", level: "intermediate" },
      { tool: "Claude/ChatGPT", level: "advanced" },
      { tool: "LangFuse", level: "beginner" },
    ],
  },
  {
    id: "nc-002",
    name: "李四",
    role: "前端工程师",
    avatar: "李",
    currentDay: 28,
    totalTasks: 15,
    completedTasks: 6,
    progressPercent: 40,
    riskLevel: "medium",
    focusPoints: ["AI生成代码审查", "运营后台业务理解", "测试用例覆盖"],
    mentorAdvice: "代码执行力不错，但需要减少对AI补全的盲信。本周安排一次结对Review，重点看边界条件和安全检查。",
    oneOnOneTopics: ["如何让Cursor解释旧代码", "AI生成测试的质量标准", "前后端联调风险"],
    mentorFeedbackTemplate: "李四，你已经能用AI提升开发速度。接下来请在每个PR里补充AI生成代码的人工检查记录，尤其关注权限、异常和空状态。",
    lastCheckIn: "2026-05-22",
    aiToolMastery: [
      { tool: "Cursor", level: "advanced" },
      { tool: "Copilot", level: "intermediate" },
      { tool: "v0", level: "beginner" },
    ],
  },
  {
    id: "nc-003",
    name: "王五",
    role: "游戏策划",
    avatar: "王",
    currentDay: 18,
    totalTasks: 15,
    completedTasks: 3,
    progressPercent: 20,
    riskLevel: "high",
    focusPoints: ["玩法拆解方法", "AI素材生成边界", "从创意到可评审方案"],
    mentorAdvice: "当前主要风险不是热情，而是产出结构不稳定。建议缩小任务范围，用一个核心玩法循环做完整拆解。",
    oneOnOneTopics: ["怎样把灵感变成规则", "AI生成内容如何校验版权与一致性", "30天交付物最低标准"],
    mentorFeedbackTemplate: "王五，本周先不要扩大题目。请聚焦一个玩法循环，提交规则、玩家目标、失败条件和数值假设四件材料，我会帮你逐项校准。",
    lastCheckIn: "2026-05-20",
    aiToolMastery: [
      { tool: "ChatGPT", level: "beginner" },
      { tool: "Midjourney", level: "beginner" },
      { tool: "Unity助手", level: "beginner" },
    ],
  },
  {
    id: "nc-004",
    name: "赵六",
    role: "游戏运营",
    avatar: "赵",
    currentDay: 36,
    totalTasks: 15,
    completedTasks: 5,
    progressPercent: 33,
    riskLevel: "medium",
    focusPoints: ["玩家分层指标", "活动复盘结构", "AI生成运营文案的审核"],
    mentorAdvice: "能快速上手活动资料，但对数据指标理解偏散。建议用固定模板完成一次活动复盘。",
    oneOnOneTopics: ["留存和转化指标怎么读", "AI如何辅助玩家反馈聚类", "运营方案怎样形成闭环"],
    mentorFeedbackTemplate: "赵六，本周请用统一模板复盘一个活动：目标、分层、素材、数据、问题、下次动作。AI可以辅助聚类，但结论要回到数据证据。",
    lastCheckIn: "2026-05-21",
    aiToolMastery: [
      { tool: "腾讯文档AI", level: "intermediate" },
      { tool: "BI助手", level: "beginner" },
      { tool: "ChatGPT", level: "intermediate" },
    ],
  },
];

export const mockHRDashboard: HRDashboardData = {
  totalNewcomers: 24,
  averageCompletionRate: 61,
  highRiskCount: 4,
  mediumRiskCount: 7,
  roleDistribution: [
    { role: "AI产品经理", count: 5, avgProgress: 68 },
    { role: "前端工程师", count: 6, avgProgress: 58 },
    { role: "游戏策划", count: 5, avgProgress: 49 },
    { role: "游戏运营", count: 4, avgProgress: 54 },
    { role: "后端工程师", count: 3, avgProgress: 70 },
    { role: "美术协同", count: 1, avgProgress: 45 },
  ],
  aiToolMasteryOverview: [
    { tool: "通用大模型", beginnerCount: 5, intermediateCount: 12, advancedCount: 7 },
    { tool: "Cursor/Copilot", beginnerCount: 9, intermediateCount: 8, advancedCount: 4 },
    { tool: "图像/素材生成", beginnerCount: 13, intermediateCount: 6, advancedCount: 2 },
    { tool: "BI + AI分析", beginnerCount: 11, intermediateCount: 8, advancedCount: 3 },
    { tool: "Agent/评测平台", beginnerCount: 16, intermediateCount: 5, advancedCount: 1 },
  ],
  orgSuggestions: [
    "把30天节点定义为强制校准点：检查AI工具链、业务理解和首个产出，避免风险拖到60天后才暴露。",
    "游戏策划和运营岗位需要更多案例库与模板库，建议由成熟员工沉淀玩法拆解、活动复盘、Prompt范式。",
    "导师反馈应结构化保存，HR每周只看高风险原因和待介入事项，减少人工追踪成本。",
    "对AI生成内容建立安全边界：版权、数值准确性、玩家体验和数据隐私必须人工复核。",
    "组织层面建设AI协作最佳实践库，把新人Boss战成果转化为团队可复用资产。",
  ],
  weeklyTrend: [
    { week: "W1", avgProgress: 8, newTasksCompleted: 12 },
    { week: "W2", avgProgress: 18, newTasksCompleted: 18 },
    { week: "W3", avgProgress: 29, newTasksCompleted: 23 },
    { week: "W4", avgProgress: 37, newTasksCompleted: 21 },
    { week: "W5", avgProgress: 45, newTasksCompleted: 25 },
    { week: "W6", avgProgress: 52, newTasksCompleted: 22 },
    { week: "W7", avgProgress: 57, newTasksCompleted: 26 },
    { week: "W8", avgProgress: 61, newTasksCompleted: 24 },
  ],
};

export const mockSolutionDoc: SolutionDoc = {
  problemDiagnosis:
    "随着企业逐步向AI Native组织转型，新人的培养目标正在发生变化。新人不仅需要熟悉业务流程，更需要快速掌握AI工具、建立人机协同思维，并能够在真实工作场景中与AI共同完成任务。在思考新人培养场景时，我发现存在三个典型问题：第一，新人不知道应该先学什么、做到什么程度算合格；第二，导师带教更多依赖个人经验，培养标准不统一；第三，HR缺少持续跟踪新人成长过程的工具，难以及时发现培养风险。传统培训手册提供的是固定内容，无法根据岗位特点和个人情况进行动态调整，因此培养效率有限。",
  solutionDesign:
    "针对以上问题，我设计了「成长副本 Growth Quest」。产品将新人入职后的90天拆分为三个阶段：30天新手村（认知建模期）、60天协作副本（人机协同期）、90天Boss战（独立产出期）。用户填写岗位方向、AI基础、当前困惑和成长目标后，系统自动生成个性化成长路径，包括阶段目标、学习任务、AI工具训练、实战任务、交付物和导师检查点。同时，系统提供新人、导师和HR三个视角，形成完整的培养闭环。",
  aiToolRationale:
    "本项目采用“双Agent协作开发”模式。CodeBuddy负责功能开发、页面实现和部署调试；Codex负责代码审查、产品评估、逻辑验证和体验优化。两者通过“开发-审查-优化”的方式协同工作，相互监督、相互提问、相互改进，持续提升产品质量。在内容生成方面，项目接入腾讯TokenHub与混元模型，根据用户画像生成成长路径、风险分析、导师建议和培养建议，使培养方案能够根据不同岗位和能力基础实现个性化适配。",
  keyConfiguration:
    "为了保证演示稳定性，系统同时支持AI生成模式与Mock模式，在接口异常时仍可完整展示核心流程。AI请求超时时间调整为60秒，失败、超时、空内容或JSON不合法时自动回退岗位差异化Mock路径；成长路径缓存优先，离开成长路径再回来不会重复调用AI，减少算力浪费；CloudBase不可用时自动回退浏览器本地存储，保证演示流程不断。",
  iterationLog: [
    "v1：完成基础成长计划生成，让新人能够看到30-60-90天阶段路径。",
    "v2：增加成长档案、风险预警、能力评估和导师反馈，使路径从“生成一次”变成“持续跟踪”。",
    "v3：补齐HR管理视角、3分钟评审模式、Mock兜底和AI解析兼容，提升线上演示稳定性。",
  ],
  effectivenessEvaluation:
    "最终形成的成长副本不仅能够帮助新人明确“下一步该做什么”，也能够帮助导师更高效地开展带教工作，并帮助HR持续观察培养效果和潜在风险。相比传统培训手册，本方案更强调个性化成长路径、人机协同能力培养以及成长过程管理。我希望通过这个产品探索一种更适合AI Native组织的人才培养方式，让新人培养从一次性培训转变为持续成长陪伴。",
};

export function getGrowthPathByRole(role: string): GrowthPath | undefined {
  return mockGrowthPaths[role] || mockGrowthPaths["ai-product-manager"];
}

export function getDefaultMockPath(): GrowthPath {
  return mockGrowthPaths["ai-product-manager"];
}
