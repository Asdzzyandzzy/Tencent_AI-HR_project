"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AbilityRadarChart } from "@/components/growth-chart";
import { buildArchive, buildArchiveAsync, deleteDemoData, getCurrentStorageMode } from "@/lib/storage";
import { buildAbilityScores } from "@/lib/risk";
import { aiLevelLabels, capabilityLabels, confusionLabels, riskLevelConfig, roleLabels, stageLabels } from "@/lib/mock-data";
import { Archive, AlertTriangle, Route, UserRound, MessageSquare, Activity, Cloud, HardDrive, Trash2, Loader2, Award, GitBranch } from "lucide-react";
import type { GrowthArchive } from "@/lib/types";
import { buildGrowthGamification, buildGrowthStoryline } from "@/lib/ai-engine";

export default function ArchivePage() {
  const [archive, setArchive] = React.useState<GrowthArchive | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [storageMode, setStorageMode] = React.useState<string>("local");
  const [deleting, setDeleting] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleteResult, setDeleteResult] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function load() {
      setLoading(true);
      setStorageMode(getCurrentStorageMode() === "cloud" ? "cloud" : "local");

      try {
        const data = await buildArchiveAsync();
        if (data) {
          setArchive(data);
        } else {
          setArchive(buildArchive());
        }
      } catch {
        setArchive(buildArchive());
      }

      setLoading(false);
    }
    load();
  }, []);

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    setDeleteResult(null);
    try {
      const result = await deleteDemoData();
      setDeleteResult(`已清空：云端${result.cloud ? "✅" : "❌"} / 本地${result.local ? "✅" : "❌"}`);
      setArchive(null);
    } catch {
      setDeleteResult("清空失败，请重试");
    }
    setDeleting(false);
    setConfirmDelete(false);
  };

  if (loading) {
    return (
      <div className="container py-20 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-brand-500 mx-auto mb-4" />
        <p className="text-muted-foreground">正在加载成长档案...</p>
      </div>
    );
  }

  if (!archive) {
    return (
      <div className="container py-20 text-center">
        <Archive className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">成长档案中心</h1>
        <p className="text-muted-foreground mb-4">暂无本地成长档案，请先填写新人画像并生成成长副本。</p>
        <Link href="/profile">
          <Button variant="gradient">创建新人画像</Button>
        </Link>
        {deleteResult && (
          <p className="text-sm text-emerald-600 mt-4">{deleteResult}</p>
        )}
      </div>
    );
  }

  const profile = archive.profile;
  const risk = archive.risk;
  const riskConfig = riskLevelConfig[risk.level];
  const completionRate = archive.latestPlan ? 18 : 0;
  const abilityScores = buildAbilityScores(profile, completionRate);
  const gamification = buildGrowthGamification(profile, completionRate);
  const storyline = buildGrowthStoryline({
    profile,
    latestPlan: archive.latestPlan,
    feedbacks: archive.mentorFeedbacks,
  });

  return (
    <div className="container py-8 md:py-12">
      <div className="mb-8 animate-fade-in">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <Badge className="mb-1 bg-blue-50 text-blue-700 border-blue-200">成长档案中心</Badge>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
              <Archive className="h-7 w-7 text-blue-500" />
              成长档案中心
            </h1>
            <p className="text-muted-foreground mt-1">沉淀新人画像、成长计划、风险状态、导师反馈和成长轨迹。</p>
          </div>
          <div className="flex items-center gap-2">
            {/* 存储状态提示 */}
            <Badge variant="outline" className={storageMode === "cloud" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"}>
              {storageMode === "cloud" ? <Cloud className="h-3 w-3 mr-1" /> : <HardDrive className="h-3 w-3 mr-1" />}
              {storageMode === "cloud" ? "云端同步" : "本地演示"}
            </Badge>
            {/* 清空演示数据 */}
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:text-red-600"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5 mr-1" />
              )}
              {confirmDelete ? "确认清空？" : "清空数据"}
            </Button>
          </div>
        </div>
        {deleteResult && (
          <p className="text-xs text-muted-foreground mt-2">{deleteResult}</p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserRound className="h-5 w-5 text-brand-500" />
              新人画像
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><span className="text-muted-foreground">姓名</span><span className="font-medium">{profile.name}</span></div>
            <div className="flex items-center justify-between"><span className="text-muted-foreground">岗位方向</span><span>{roleLabels[profile.roleDirection]}</span></div>
            <div className="flex items-center justify-between"><span className="text-muted-foreground">当前身份</span><span>{stageLabels[profile.currentStage]}</span></div>
            <div className="flex items-center justify-between"><span className="text-muted-foreground">AI基础</span><span>{aiLevelLabels[profile.aiLevel]}</span></div>
            <div className="flex items-center justify-between"><span className="text-muted-foreground">最大困惑</span><span>{confusionLabels[profile.currentConfusion]}</span></div>
            <div className="flex flex-wrap gap-1 pt-2">
              {profile.targetCapabilities.map((cap) => (
                <Badge key={cap} variant="secondary">{capabilityLabels[cap]}</Badge>
              ))}
            </div>
            <p className="rounded-lg bg-muted/40 p-3 text-muted-foreground">{profile.goalIn90Days}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Award className="h-5 w-5 text-amber-500" />
              成长等级与成就
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-2xl font-bold">{gamification.level}</div>
              <p className="text-xs text-muted-foreground">{gamification.experience} / {gamification.nextLevelExperience} XP</p>
            </div>
            <Progress value={(gamification.experience / gamification.nextLevelExperience) * 100} />
            <div className="flex flex-wrap gap-1.5">
              {gamification.badges.map((badge) => (
                <Badge key={badge} variant="secondary">{badge}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              当前风险等级
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Badge className={`${riskConfig.bgColor} ${riskConfig.color}`}>{riskConfig.label} · {risk.score}分</Badge>
            {risk.reasons.map((reason) => (
              <p key={reason} className="text-sm text-muted-foreground">{reason}</p>
            ))}
            <div className="rounded-lg bg-muted/40 p-3">
              <p className="text-sm font-medium mb-1">下一步建议</p>
              <p className="text-sm text-muted-foreground">{risk.suggestions[0]}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Route className="h-5 w-5 text-purple-500" />
              最近一次成长计划
            </CardTitle>
            <CardDescription>{archive.latestPlan ? new Date(archive.latestPlan.generatedAt).toLocaleString("zh-CN") : "尚未生成"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">当前成长阶段：{archive.currentStage}</p>
            <Progress value={0} />
            {archive.latestPlan ? (
              <div className="grid gap-2">
                {archive.latestPlan.plan.map((stage) => (
                  <div key={stage.stage} className="rounded-lg border p-3 text-sm">
                    <span className="font-medium">{stage.title}</span>
                    <p className="text-muted-foreground mt-1">{stage.objective}</p>
                  </div>
                ))}
              </div>
            ) : (
              <Link href="/growth-path"><Button variant="outline">查看或生成成长路径</Button></Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-emerald-500" />
              能力评估
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AbilityRadarChart data={abilityScores} height={280} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <GitBranch className="h-5 w-5 text-blue-500" />
              成长故事线
            </CardTitle>
            <CardDescription>串联画像、阶段、风险变化和导师反馈轨迹</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {storyline.map((item, index) => (
              <div key={`${item.title}-${index}`} className="flex gap-3 rounded-lg border p-3 text-sm">
                <Badge variant="outline" className="h-fit shrink-0">{item.type}</Badge>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{item.title}</p>
                    <span className="text-xs text-muted-foreground">{item.date}</span>
                  </div>
                  <p className="text-muted-foreground mt-1">{item.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-5 w-5 text-amber-500" />
              导师反馈
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {archive.mentorFeedbacks.length ? archive.mentorFeedbacks.map((item) => (
              <div key={item.id} className="rounded-lg border p-3 text-sm">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="outline">{new Date(item.createdAt).toLocaleString("zh-CN")}</Badge>
                  {item.needsHRIntervention && <Badge className="bg-red-50 text-red-700">HR介入</Badge>}
                </div>
                <p className="text-muted-foreground">{item.content}</p>
              </div>
            )) : <p className="text-sm text-muted-foreground">暂无导师反馈。可在导师看板中保存反馈记录。</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">能力成长轨迹</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {abilityScores.map((item, index) => (
              <div key={item.capability} className="text-sm">
                <div className="flex justify-between mb-1">
                  <span>{item.capability}</span>
                  <span className="text-muted-foreground">{item.score}</span>
                </div>
                <Progress value={item.score} />
                <p className="text-xs text-muted-foreground mt-1">
                  {index < 2 ? "新手村重点提升项" : index < 4 ? "协作副本验证项" : "Boss战展示项"}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">原始轨迹记录</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {archive.trajectory.map((item, index) => (
              <div key={`${item.event}-${index}`} className="flex gap-3 text-sm">
                <Badge variant="outline" className="h-fit shrink-0">{item.date}</Badge>
                <div>
                  <p className="font-medium">{item.event}</p>
                  <p className="text-muted-foreground">{item.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
