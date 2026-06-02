// ==================== 用户画像类型 ====================

export type RoleDirection =
  | "game-designer"
  | "ai-product-manager"
  | "frontend-engineer"
  | "backend-engineer"
  | "game-operator"
  | "art-collaboration";

export type CurrentStage = "fresh-graduate" | "intern" | "transfer";

export type AILevel = "zero" | "beginner" | "proficient";

export type CurrentConfusion =
  | "business"
  | "tools"
  | "collaboration"
  | "output";

export type TargetCapability =
  | "ai-tool-usage"
  | "business-understanding"
  | "project-delivery"
  | "human-ai-collaboration"
  | "cross-team-collaboration";

export interface NewcomerProfile {
  name: string;
  roleDirection: RoleDirection;
  currentStage: CurrentStage;
  aiLevel: AILevel;
  currentConfusion: CurrentConfusion;
  targetCapabilities: TargetCapability[];
  goalIn90Days: string;
}

// ==================== 成长路径类型 ====================

export interface GrowthTask {
  id: string;
  title: string;
  description: string;
  type: "learning" | "practice" | "checkpoint";
  duration: string;
  resources?: string[];
}

export interface AIToolRecommendation {
  name: string;
  description: string;
  useCase: string;
  difficulty: "basic" | "intermediate" | "advanced";
}

export interface Deliverable {
  name: string;
  description: string;
  format: string;
}

export interface MentorCheckQuestion {
  id: string;
  question: string;
  category: string;
}

export interface StagePlan {
  stage: 30 | 60 | 90;
  title: string;
  subtitle: string;
  positioning: string;
  objective: string;
  tasks: GrowthTask[];
  learningContent: string[];
  practiceTasks: string[];
  aiTools: AIToolRecommendation[];
  deliverables: Deliverable[];
  evaluationCriteria: string[];
  mentorCheckQuestions: MentorCheckQuestion[];
}

export interface GrowthPath {
  id: string;
  profile: NewcomerProfile;
  plan: StagePlan[];
  generatedAt: string;
  source: "mock" | "ai";
  errorMessage?: string;
}

export interface RiskAssessment {
  level: "low" | "medium" | "high";
  score: number;
  reasons: string[];
  suggestions: string[];
}

export interface AbilityScore {
  capability: string;
  score: number;
}

export interface ProfileAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  keyRisks: string[];
}

export interface MentorCopilot {
  weeklyFocus: string[];
  recommendedQuestions: string[];
  feedbackAdvice: string;
  needsHRIntervention: boolean;
}

export interface HRCopilot {
  orgRisks: string[];
  capabilityGaps: string[];
  trainingSuggestions: string[];
}

export interface GrowthGamification {
  level: string;
  experience: number;
  nextLevelExperience: number;
  badges: string[];
  currentStageName: string;
  nextUnlockCondition: string;
}

export interface MentorFeedback {
  id: string;
  newcomerId: string;
  newcomerName: string;
  content: string;
  createdAt: string;
  riskLevel: "low" | "medium" | "high";
  needsHRIntervention: boolean;
}

export interface GrowthArchive {
  profile: NewcomerProfile;
  currentStage: string;
  latestPlan?: GrowthPath;
  risk: RiskAssessment;
  mentorFeedbacks: MentorFeedback[];
  trajectory: {
    date: string;
    event: string;
    detail: string;
  }[];
}

// ==================== 成长地图类型 ====================

export interface Milestone {
  id?: string;
  day: number;
  title: string;
  description: string;
  type: "onboarding" | "learning" | "practice" | "review" | "delivery";
  status: "completed" | "in-progress" | "upcoming";
  deliverables?: string[];
}

export interface GrowthMapRecord {
  id: string;
  profileId: string;
  profileName: string;
  milestones: Milestone[];
  createdAt: string;
  updatedAt: string;
}

// ==================== 导师看板类型 ====================

export interface NewcomerProgress {
  id: string;
  name: string;
  role: string;
  avatar: string;
  currentDay: number;
  totalTasks: number;
  completedTasks: number;
  progressPercent: number;
  riskLevel: "low" | "medium" | "high";
  focusPoints: string[];
  mentorAdvice: string;
  oneOnOneTopics: string[];
  mentorFeedbackTemplate: string;
  lastCheckIn: string;
  aiToolMastery: {
    tool: string;
    level: "beginner" | "intermediate" | "advanced";
  }[];
}

// ==================== HR 看板类型 ====================

export interface HRDashboardData {
  totalNewcomers: number;
  averageCompletionRate: number;
  highRiskCount: number;
  mediumRiskCount: number;
  roleDistribution: {
    role: string;
    count: number;
    avgProgress: number;
  }[];
  aiToolMasteryOverview: {
    tool: string;
    beginnerCount: number;
    intermediateCount: number;
    advancedCount: number;
  }[];
  orgSuggestions: string[];
  weeklyTrend: {
    week: string;
    avgProgress: number;
    newTasksCompleted: number;
  }[];
}

// ==================== 方案说明类型 ====================

export interface SolutionDoc {
  problemDiagnosis: string;
  solutionDesign: string;
  aiToolRationale: string;
  keyConfiguration: string;
  iterationLog: string[];
  effectivenessEvaluation: string;
}

// ==================== 导航项 ====================

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}
