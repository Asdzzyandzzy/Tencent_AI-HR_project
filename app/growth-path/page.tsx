"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StageCard } from "@/components/stage-card";
import { MockToggle } from "@/components/mock-toggle";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Sparkles,
  ArrowLeft,
  Copy,
  Download,
  Check,
  Loader2,
  Brain,
  Database,
  Target,
  AlertTriangle,
  Cloud,
  HardDrive,
  Award,
  LockKeyhole,
  MapPin,
  ListChecks,
} from "lucide-react";
import type { GrowthPath, NewcomerProfile } from "@/lib/types";
import { roleLabels, stageLabels, aiLevelLabels, capabilityLabels, confusionLabels } from "@/lib/mock-data";
import { generateGrowthPath } from "@/lib/api-client";
import { generateMarkdown, copyToClipboard, downloadAsFile } from "@/lib/utils";
import { assessGrowthRisk, buildAbilityScores } from "@/lib/risk";
import { saveGrowthPlan, saveProfile, getCurrentStorageMode, loadProfile, loadGrowthPlan } from "@/lib/storage";
import { AbilityRadarChart } from "@/components/growth-chart";
import { analyzeProfile, buildGrowthGamification } from "@/lib/ai-engine";

export default function GrowthPathPage() {
  const [profile, setProfile] = useState<NewcomerProfile | null>(null);
  const [growthPath, setGrowthPath] = useState<GrowthPath | null>(null);
  const [loading, setLoading] = useState(false);
  const [isMock, setIsMock] = useState(process.env.NEXT_PUBLIC_USE_MOCK !== "false");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<string>("local");

  // Load profile and reuse an existing path before deciding to call AI.
  useEffect(() => {
    const stored = sessionStorage.getItem("newcomerProfile");
    const storedMock = sessionStorage.getItem("useMock");
    const storedPath = sessionStorage.getItem("growthPath");
    const p = stored ? (JSON.parse(stored) as NewcomerProfile) : loadProfile();
    if (!p) return;

    setProfile(p);
    setIsMock(storedMock ? storedMock === "true" : process.env.NEXT_PUBLIC_USE_MOCK !== "false");

    const parsedPath = storedPath ? (JSON.parse(storedPath) as GrowthPath) : loadGrowthPlan();
    if (parsedPath?.profile?.name === p.name) {
      setGrowthPath(parsedPath);
      sessionStorage.setItem("growthPath", JSON.stringify(parsedPath));
      setStorageMode(getCurrentStorageMode());
    }
  }, []);

  // Auto-generate path when profile is loaded
  useEffect(() => {
    if (profile && !growthPath) {
      handleGenerate();
    }
  }, [profile]);

  const handleGenerate = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError(null);

    try {
      const path = await generateGrowthPath(profile);
      setGrowthPath(path);
      sessionStorage.setItem("growthPath", JSON.stringify(path));
      await saveGrowthPlan(path);
      saveProfile(profile);
      setStorageMode(getCurrentStorageMode());
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败");
    } finally {
      setLoading(false);
    }
  }, [profile]);

  const handleCopyMarkdown = async () => {
    if (!growthPath) return;
    const md = generateMarkdown(growthPath);
    await copyToClipboard(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    if (!growthPath) return;
    const md = generateMarkdown(growthPath);
    downloadAsFile(md, `growth-quest-${growthPath.profile.name}-${Date.now()}.md`);
  };

  const handleMockToggle = (val: boolean) => {
    setIsMock(val);
    sessionStorage.setItem("useMock", String(val));
  };

  const handleRegenerate = () => {
    setGrowthPath(null);
    sessionStorage.removeItem("growthPath");
    handleGenerate();
  };

  if (!profile) {
    return (
      <div className="container py-20 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <Target className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold">请先填写新人画像</h2>
          <p className="text-muted-foreground">还没有填写个人信息，请先完成画像填写</p>
          <Link href="/profile">
            <Button variant="gradient">
              <ArrowLeft className="h-4 w-4 mr-2" />
              前往填写画像
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const completionRate = growthPath ? 18 : 0;
  const risk = assessGrowthRisk({ profile, completionRate, mentorFeedbacks: [] });
  const abilityScores = buildAbilityScores(profile, completionRate);
  const analysis = analyzeProfile(profile);
  const gamification = buildGrowthGamification(profile, completionRate);
  const currentStage = growthPath?.plan[0];
  const currentTasks = currentStage?.tasks.slice(0, 3) || [];

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div className="flex items-center gap-3">
          <Link href="/profile">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <Badge className="mb-1 bg-emerald-50 text-emerald-700 border-emerald-200">
              第 2 步
            </Badge>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">成长副本</h1>
            <p className="text-sm text-muted-foreground mt-1">新手村、协作副本、Boss战三阶段成长路径</p>
          </div>
        </div>
      </div>

      {/* Profile Summary */}
      <Card className="mb-8 animate-fade-in-up">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-lg shadow-lg">
                {profile.name.charAt(0)}
              </div>
              <div>
                <CardTitle className="text-lg">{profile.name}</CardTitle>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  <Badge variant="secondary">
                    {roleLabels[profile.roleDirection] || profile.roleDirection}
                  </Badge>
                  <Badge variant="outline">
                    {stageLabels[profile.currentStage] || profile.currentStage}
                  </Badge>
                  <Badge variant="outline">
                    AI: {aiLevelLabels[profile.aiLevel] || profile.aiLevel}
                  </Badge>
                  <Badge variant="outline">
                    困惑: {confusionLabels[profile.currentConfusion] || profile.currentConfusion}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <MockToggle isMock={isMock} onToggle={handleMockToggle} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {profile.targetCapabilities.map((cap) => (
              <Badge key={cap} variant="secondary" className="text-xs">
                {capabilityLabels[cap] || cap}
              </Badge>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">90天目标：</span>
            {profile.goalIn90Days}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr_1fr] mb-8 animate-fade-in-up">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5 text-brand-500" />
              我现在在哪
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Badge className="bg-brand-50 text-brand-700 border-brand-200">
              {gamification.currentStageName}
            </Badge>
            <p className="text-sm text-muted-foreground">
              当前重点是建立游戏业务、AI工具链和导师协作的共同语言。
            </p>
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>成长进度</span>
                <span>{completionRate}%</span>
              </div>
              <Progress value={completionRate} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              成长经验值
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-2xl font-bold">{gamification.experience} XP</div>
              <p className="text-xs text-muted-foreground">{gamification.level}</p>
            </div>
            <Progress value={(gamification.experience / gamification.nextLevelExperience) * 100} />
            <div className="flex flex-wrap gap-1.5">
              {gamification.badges.map((badge) => (
                <Badge key={badge} variant="secondary" className="text-xs">{badge}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <LockKeyhole className="h-5 w-5 text-emerald-500" />
              下一阶段解锁条件
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{gamification.nextUnlockCondition}</p>
            <Separator />
            <p className="text-sm font-medium">成长建议</p>
            <p className="text-sm text-muted-foreground">{risk.suggestions[0]}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] mb-8 animate-fade-in-up">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-purple-500" />
              当前任务
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentTasks.length ? currentTasks.map((task) => (
              <div key={task.id} className="rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{task.title}</p>
                  <Badge variant="outline" className="text-xs">{task.duration}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground">生成成长副本后展示当前任务。</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">用户画像分析</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <InsightBlock title="优势" items={analysis.strengths} />
            <InsightBlock title="短板" items={analysis.weaknesses} />
            <InsightBlock title="成长机会" items={analysis.opportunities} />
            <InsightBlock title="关键提醒" items={analysis.keyRisks} />
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8 animate-fade-in-up">
        <CardHeader>
          <CardTitle className="text-lg">能力雷达图</CardTitle>
        </CardHeader>
        <CardContent>
          <AbilityRadarChart data={abilityScores} height={280} />
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
          <Loader2 className="h-10 w-10 animate-spin text-brand-500 mb-4" />
          <p className="text-lg font-medium">
            {isMock ? "正在从 Mock 数据加载..." : "正在调用 AI 模型生成..."}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {isMock ? "离线模式，瞬间加载" : "AI 正在为你定制专属成长路径，请稍候..."}
          </p>
          {!isMock && (
            <p className="text-xs text-amber-500 mt-2">首次调用可能需要 10-30 秒</p>
          )}
        </div>
      )}

      {/* AI Error Banner */}
      {growthPath?.errorMessage && !loading && (
        <Card className="mb-8 border-amber-200 bg-amber-50 animate-fade-in">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-amber-800">AI 生成未成功</p>
                <p className="text-sm text-amber-700 mt-1">{growthPath.errorMessage}</p>
                <p className="text-xs text-amber-600 mt-2">当前显示的是 Mock 数据。你可以切换到 Mock 模式或稍后重试。</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {error && !loading && (
        <Card className="mb-8 border-red-200 bg-red-50 animate-fade-in">
          <CardContent className="py-4">
            <p className="text-red-600 text-sm">{error}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={handleRegenerate}>
              重试
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Growth Path Result */}
      {growthPath && !loading && (
        <>
          {/* Source Badge & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 animate-fade-in-up">
            <div className="flex items-center gap-2">
              <Badge
                className={
                  growthPath.source === "ai"
                    ? "bg-purple-50 text-purple-700 border-purple-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }
              >
                {growthPath.source === "ai" ? (
                  <Brain className="h-3.5 w-3.5 mr-1" />
                ) : (
                  <Database className="h-3.5 w-3.5 mr-1" />
                )}
                {growthPath.source === "ai" ? "AI 生成" : "Mock 数据"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                生成时间：{new Date(growthPath.generatedAt).toLocaleString("zh-CN")}
              </span>
              <Badge variant="outline" className={storageMode === "cloud" ? "border-emerald-200 bg-emerald-50 text-emerald-700 text-xs" : "border-amber-200 bg-amber-50 text-amber-700 text-xs"}>
                {storageMode === "cloud" ? <Cloud className="h-3 w-3 mr-1" /> : <HardDrive className="h-3 w-3 mr-1" />}
                {storageMode === "cloud" ? "云端同步" : "本地存储"}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyMarkdown}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-1.5 text-emerald-500" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-1.5" />
                    复制方案
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadMarkdown}
              >
                <Download className="h-4 w-4 mr-1.5" />
                导出 Markdown
              </Button>
              <Button
                variant="gradient"
                size="sm"
                onClick={handleRegenerate}
              >
                <Sparkles className="h-4 w-4 mr-1.5" />
                重新生成
              </Button>
            </div>
          </div>

          {/* Stage Cards */}
          <div className="space-y-6">
            {growthPath.plan.map((stage, index) => (
              <StageCard key={stage.stage} stage={stage} index={index} />
            ))}
          </div>
        </>
      )}

      {/* No result yet */}
      {!growthPath && !loading && !error && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">点击下方按钮生成成长路径</p>
          <Button variant="gradient" className="mt-4" onClick={handleGenerate}>
            <Sparkles className="h-4 w-4 mr-2" />
            生成成长副本
          </Button>
        </div>
      )}
    </div>
  );
}

function InsightBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg bg-muted/40 p-3">
      <p className="text-sm font-medium mb-2">{title}</p>
      <ul className="space-y-1">
        {items.slice(0, 2).map((item) => (
          <li key={item} className="text-xs text-muted-foreground leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
