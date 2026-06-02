"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MockToggle } from "@/components/mock-toggle";
import {
  User,
  Briefcase,
  GraduationCap,
  Brain,
  Target,
  Flag,
  Sparkles,
  ArrowRight,
  Check,
  X,
} from "lucide-react";
import type { NewcomerProfile, RoleDirection, CurrentStage, AILevel, TargetCapability } from "@/lib/types";
import {
  roleLabels,
  stageLabels,
  aiLevelLabels,
  capabilityLabels,
  confusionLabels,
} from "@/lib/mock-data";
import { saveUserProfile, saveProfile } from "@/lib/storage";

const roleDirections: { value: RoleDirection; icon: React.ElementType }[] = [
  { value: "game-designer", icon: Target },
  { value: "ai-product-manager", icon: Brain },
  { value: "frontend-engineer", icon: Briefcase },
  { value: "backend-engineer", icon: Briefcase },
  { value: "game-operator", icon: Briefcase },
  { value: "art-collaboration", icon: Briefcase },
];

const stages: { value: CurrentStage; label: string }[] = [
  { value: "fresh-graduate", label: "校招新人" },
  { value: "intern", label: "实习生" },
  { value: "transfer", label: "转岗员工" },
];

const aiLevels: { value: AILevel; label: string; desc: string }[] = [
  { value: "zero", label: "零基础", desc: "从未使用过AI工具" },
  { value: "beginner", label: "入门", desc: "偶尔使用ChatGPT等工具" },
  { value: "proficient", label: "熟练", desc: "能稳定把AI嵌入工作流" },
];

const capabilities: { value: TargetCapability; label: string; desc: string }[] = [
  { value: "ai-tool-usage", label: "AI工具链", desc: "掌握岗位相关AI工具与Prompt工作流" },
  { value: "business-understanding", label: "业务理解", desc: "理解游戏项目目标、玩家体验和商业约束" },
  { value: "project-delivery", label: "项目交付", desc: "完成可评审、可复盘的真实产出" },
  { value: "human-ai-collaboration", label: "人机协作", desc: "明确AI辅助、人类判断和校验边界" },
  { value: "cross-team-collaboration", label: "跨团队沟通", desc: "与策划、产品、工程、美术、运营高效对齐" },
];

export default function ProfilePage() {
  const router = useRouter();
  const [isMock, setIsMock] = useState(process.env.NEXT_PUBLIC_USE_MOCK !== "false");
  const [name, setName] = useState("");
  const [roleDirection, setRoleDirection] = useState<RoleDirection>("game-designer");
  const [currentStage, setCurrentStage] = useState<CurrentStage>("fresh-graduate");
  const [aiLevel, setAiLevel] = useState<AILevel>("beginner");
  const [currentConfusion, setCurrentConfusion] = useState<NewcomerProfile["currentConfusion"]>("output");
  const [selectedCapabilities, setSelectedCapabilities] = useState<TargetCapability[]>([
    "ai-tool-usage",
    "project-delivery",
  ]);
  const [goalIn90Days, setGoalIn90Days] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleCapability = (cap: TargetCapability) => {
    setSelectedCapabilities((prev) =>
      prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]
    );
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "请输入姓名";
    if (selectedCapabilities.length === 0) errs.capabilities = "请至少选择一个目标能力";
    if (!goalIn90Days.trim()) errs.goal = "请填写90天期望状态";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!validate()) return;

    const profile: NewcomerProfile = {
      name: name.trim(),
      roleDirection,
      currentStage,
      aiLevel,
      currentConfusion,
      targetCapabilities: selectedCapabilities,
      goalIn90Days: goalIn90Days.trim(),
    };

    sessionStorage.setItem("newcomerProfile", JSON.stringify(profile));
    sessionStorage.setItem("useMock", String(isMock));

    setSubmitting(true);
    try {
      await saveUserProfile(profile);
    } catch (err) {
      console.warn("[Profile] 保存画像时出错:", err);
    }
    setSubmitting(false);
    router.push("/growth-path");
  };

  return (
    <div className="container py-8 md:py-12 max-w-3xl">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <Badge className="mb-3 bg-brand-50 text-brand-700 border-brand-200">
          第 1 步
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight mb-2">新人画像</h1>
        <p className="text-muted-foreground">
          填写游戏行业新人画像，生成专属的90天「成长副本」
        </p>
      </div>

      {/* Mock Toggle */}
      <div className="mb-6 animate-fade-in-up">
        <MockToggle isMock={isMock} onToggle={setIsMock} />
      </div>

      <div className="space-y-6">
        {/* 姓名 */}
        <Card className="animate-fade-in-up">
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-brand-500" />
              <CardTitle className="text-lg">基本信息</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                姓名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: "" }));
                }}
                placeholder="请输入你的姓名"
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 岗位方向 */}
        <Card className="animate-fade-in-up animate-delay-100">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-brand-500" />
              <CardTitle className="text-lg">岗位方向</CardTitle>
            </div>
            <CardDescription>覆盖游戏策划、AI产品、工程、运营与美术协同岗位</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {roleDirections.map((role) => (
                <button
                  key={role.value}
                  onClick={() => setRoleDirection(role.value)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all duration-200 ${
                    roleDirection === role.value
                      ? "border-brand-500 bg-brand-50 text-brand-700 shadow-sm"
                      : "border-transparent bg-muted/50 hover:bg-muted hover:border-muted-foreground/20 text-muted-foreground"
                  }`}
                >
                  <role.icon className="h-5 w-5" />
                  <span className="text-xs font-medium">
                    {roleLabels[role.value]}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 当前阶段 */}
        <Card className="animate-fade-in-up animate-delay-200">
          <CardHeader>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-brand-500" />
              <CardTitle className="text-lg">当前阶段</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {stages.map((stage) => (
                <button
                  key={stage.value}
                  onClick={() => setCurrentStage(stage.value)}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                    currentStage === stage.value
                      ? "border-brand-500 bg-brand-50 text-brand-700 shadow-sm"
                      : "border-transparent bg-muted/50 hover:bg-muted text-muted-foreground"
                  }`}
                >
                  {stage.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI基础 */}
        <Card className="animate-fade-in-up animate-delay-300">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-brand-500" />
              <CardTitle className="text-lg">AI基础水平</CardTitle>
            </div>
            <CardDescription>评估你当前的AI工具使用能力</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              {aiLevels.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setAiLevel(level.value)}
                  className={`flex items-center justify-between p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                    aiLevel === level.value
                      ? "border-brand-500 bg-brand-50 shadow-sm"
                      : "border-transparent bg-muted/50 hover:bg-muted"
                  }`}
                >
                  <div>
                    <span
                      className={`text-sm font-medium ${
                        aiLevel === level.value ? "text-brand-700" : "text-foreground"
                      }`}
                    >
                      {level.label}
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {level.desc}
                    </p>
                  </div>
                  {aiLevel === level.value && (
                    <Check className="h-4 w-4 text-brand-500" />
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 当前最大困惑 */}
        <Card className="animate-fade-in-up animate-delay-300">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-brand-500" />
              <CardTitle className="text-lg">当前最大困惑</CardTitle>
            </div>
            <CardDescription>用于判断成长风险和导师介入重点</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(confusionLabels) as NewcomerProfile["currentConfusion"][]).map((key) => (
                <button
                  key={key}
                  onClick={() => setCurrentConfusion(key)}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                    currentConfusion === key
                      ? "border-brand-500 bg-brand-50 text-brand-700 shadow-sm"
                      : "border-transparent bg-muted/50 hover:bg-muted text-muted-foreground"
                  }`}
                >
                  {confusionLabels[key]}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 目标能力 */}
        <Card className="animate-fade-in-up animate-delay-400">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-brand-500" />
              <CardTitle className="text-lg">目标能力</CardTitle>
            </div>
            <CardDescription>选择你在90天内最想提升的能力（可多选）</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              {capabilities.map((cap) => {
                const isSelected = selectedCapabilities.includes(cap.value);
                return (
                  <button
                    key={cap.value}
                    onClick={() => toggleCapability(cap.value)}
                    className={`flex items-center justify-between p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                      isSelected
                        ? "border-brand-500 bg-brand-50 shadow-sm"
                        : "border-transparent bg-muted/50 hover:bg-muted"
                    }`}
                  >
                    <div>
                      <span
                        className={`text-sm font-medium ${
                          isSelected ? "text-brand-700" : "text-foreground"
                        }`}
                      >
                        {cap.label}
                      </span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {cap.desc}
                      </p>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-brand-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
            {errors.capabilities && (
              <p className="text-xs text-red-500 mt-2">{errors.capabilities}</p>
            )}
          </CardContent>
        </Card>

        {/* 90天期望 */}
        <Card className="animate-fade-in-up animate-delay-500">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-brand-500" />
              <CardTitle className="text-lg">90天后期望状态</CardTitle>
            </div>
            <CardDescription>
              描述你希望在90天后达到的工作状态和能力水平
            </CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              value={goalIn90Days}
              onChange={(e) => {
                setGoalIn90Days(e.target.value);
                if (errors.goal) setErrors((p) => ({ ...p, goal: "" }));
              }}
              placeholder="例如：能够独立完成一个AI辅助玩法验证方案，并输出规则、原型、评估指标和复盘建议"
              rows={4}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all resize-none"
            />
            {errors.goal && (
              <p className="text-xs text-red-500 mt-1">{errors.goal}</p>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end pt-4 animate-fade-in-up">
          <Button size="lg" variant="gradient" onClick={handleSubmit} disabled={submitting} className="group">
            {submitting ? (
              <>保存中...</>
            ) : (
              <>
                <Sparkles className="h-5 w-5 mr-2" />
                生成成长副本
                <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
