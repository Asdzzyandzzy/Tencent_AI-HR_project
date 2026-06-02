"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MentorCard } from "@/components/mentor-card";
import { StatCard } from "@/components/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  AlertTriangle,
  TrendingUp,
  Calendar,
  CheckCircle2,
  Search,
  MessageSquare,
  Download,
  Cloud,
  HardDrive,
  Loader2,
  Trash2,
  RefreshCw,
} from "lucide-react";
import type { GrowthMapRecord, MentorFeedback, NewcomerProgress, NewcomerProfile } from "@/lib/types";
import { mockMilestones, mockNewcomerProgressList, riskLevelConfig, roleLabels } from "@/lib/mock-data";
import { getUserProfiles, getCurrentStorageMode, deleteNewcomerData, getMentorFeedbacks, getGrowthMapByProfile, calculateGrowthMapProgress } from "@/lib/storage";
import { assessGrowthRisk } from "@/lib/risk";

export default function MentorDashboardPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [storageMode, setStorageMode] = useState<string>("local");
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<(NewcomerProfile & { id: string; createdAt: string; updatedAt: string })[]>([]);
  const [feedbacks, setFeedbacks] = useState<MentorFeedback[]>([]);
  const [growthMaps, setGrowthMaps] = useState<GrowthMapRecord[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // 加载数据
  const loadData = useCallback(async () => {
    setLoading(true);
    setStorageMode(getCurrentStorageMode() === "cloud" ? "cloud" : "local");
    try {
      const p = await getUserProfiles();
      const fb = await getMentorFeedbacks();
      const maps = p.length > 0
        ? await Promise.all(p.map((profile) => getGrowthMapByProfile(profile.id, profile.name, mockMilestones)))
        : [];
      setProfiles(p);
      setFeedbacks(fb as MentorFeedback[]);
      setGrowthMaps(maps);
      console.log(`[导师看板] 已加载 ${p.length} 个画像, ${maps.length} 张成长地图, ${fb.length} 条反馈`);
    } catch (err) {
      console.warn("[导师看板] 数据加载失败:", err);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 删除新人和关联计划
  const handleDelete = async (profileName: string, profileId: string) => {
    if (!confirm(`确定要删除「${profileName}」的所有数据吗？此操作不可撤销。`)) return;
    setDeletingId(profileId);
    try {
      await deleteNewcomerData(profileName, profileId);
      await loadData(); // 重新加载
      console.log(`[导师看板] 已删除: ${profileName}`);
    } catch (err) {
      console.error("[导师看板] 删除失败:", err);
    }
    setDeletingId(null);
  };

  // 构建显示用的新人列表：优先真实数据，回退 Mock
  const displayList: NewcomerProgress[] = profiles.length > 0
    ? profiles.map((p, i) => {
        const mockRef = mockNewcomerProgressList[i % mockNewcomerProgressList.length];
        const map = growthMaps.find((item) => item.profileId === p.id || item.profileName === p.name);
        const progress = calculateGrowthMapProgress(map?.milestones || []);
        const relatedFeedbacks = feedbacks.filter((item) => item.newcomerId === p.id || item.newcomerName === p.name);
        const risk = assessGrowthRisk({
          profile: p,
          completionRate: progress.progressPercent,
          mentorFeedbacks: relatedFeedbacks,
        });
        return {
          id: p.id,
          name: p.name,
          avatar: p.name.charAt(0),
          role: roleLabels[p.roleDirection] || p.roleDirection,
          riskLevel: risk.level,
          progressPercent: progress.progressPercent,
          currentDay: progress.currentDay,
          totalTasks: progress.totalTasks || 0,
          completedTasks: progress.completedTasks,
          focusPoints: mockRef?.focusPoints || ["熟悉业务环境", "了解AI工具链"],
          mentorAdvice: mockRef?.mentorAdvice || "建议先从基础工具入手",
          oneOnOneTopics: mockRef?.oneOnOneTopics || ["入职感受", "工具学习进度"],
          mentorFeedbackTemplate: mockRef?.mentorFeedbackTemplate || "",
          lastCheckIn: p.createdAt ? new Date(p.createdAt).toLocaleDateString("zh-CN") : "未沟通",
          aiToolMastery: mockRef?.aiToolMastery || [],
        };
      })
    : mockNewcomerProgressList;

  const filtered = displayList.filter((n) => {
    const matchSearch = n.name.includes(searchTerm) || n.role.includes(searchTerm);
    const matchRisk = riskFilter === "all" || n.riskLevel === riskFilter;
    return matchSearch && matchRisk;
  });

  const totalNewcomers = displayList.length;
  const avgProgress = Math.round(
    displayList.reduce((s, n) => s + n.progressPercent, 0) / Math.max(totalNewcomers, 1)
  );
  const highRiskCount = displayList.filter((n) => n.riskLevel === "high").length;
  const mediumRiskCount = displayList.filter((n) => n.riskLevel === "medium").length;
  const upcomingReviews = displayList.filter((n) => {
    return n.currentDay >= 25 && n.currentDay <= 35;
  }).length;

  const handleCopyFeedback = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) {
    return (
      <div className="container py-20 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-brand-500 mx-auto mb-4" />
        <p className="text-muted-foreground">正在从云端加载导师看板数据...</p>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <Badge className="mb-1 bg-purple-50 text-purple-700 border-purple-200">
            导师看板
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-7 w-7 text-purple-500" />
            导师看板
          </h1>
          <p className="text-muted-foreground mt-1">
            聚焦“我带的人怎么样、哪里有风险、本周怎么带”
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={storageMode === "cloud" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"}>
            {storageMode === "cloud" ? <Cloud className="h-3 w-3 mr-1" /> : <HardDrive className="h-3 w-3 mr-1" />}
            {storageMode === "cloud" ? "云端同步" : "本地演示"}
          </Badge>
          <Button variant="outline" size="sm" onClick={loadData}>
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            刷新
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="负责新人"
          value={totalNewcomers}
          icon={Users}
          colorClass="text-purple-600"
        />
        <StatCard
          title="学员平均进度"
          value={`${avgProgress}%`}
          description="整体进度良好"
          icon={TrendingUp}
          trend={avgProgress > 50 ? "up" : "down"}
          trendValue="+5%"
          colorClass="text-brand-600"
        />
        <StatCard
          title="高风险人数"
          value={highRiskCount}
          description={`中风险 ${mediumRiskCount} 人`}
          icon={AlertTriangle}
          colorClass={highRiskCount > 0 ? "text-red-600" : "text-emerald-600"}
        />
        <StatCard
          title="本周需复盘"
          value={upcomingReviews}
          description="需安排1v1沟通"
          icon={Calendar}
          colorClass="text-amber-600"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-in-up">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="搜索姓名或岗位..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-2">
          {[
            { value: "all", label: "全部" },
            { value: "low", label: "低风险" },
            { value: "medium", label: "中风险" },
            { value: "high", label: "高风险" },
          ].map((f) => (
            <Button
              key={f.value}
              variant={riskFilter === f.value ? "default" : "outline"}
              size="sm"
              onClick={() => setRiskFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Empty state for real data */}
      {profiles.length === 0 && !loading && (
        <Card className="mb-6 border-dashed border-2 border-muted-foreground/20">
          <CardContent className="py-8 text-center">
            <Users className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium text-muted-foreground">还没有新人画像数据</p>
            <p className="text-sm text-muted-foreground mt-1">当前显示的是演示数据。请在「新人画像」页面创建数据。</p>
          </CardContent>
        </Card>
      )}

      {/* Newcomer Cards */}
      <Tabs defaultValue="grid" className="animate-fade-in-up">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="grid">卡片视图</TabsTrigger>
            <TabsTrigger value="list">列表视图</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1.5" />
              导出报告
            </Button>
          </div>
        </div>

        <TabsContent value="grid">
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((newcomer) => (
              <div key={newcomer.id} className="relative group">
                <MentorCard
                  newcomer={newcomer}
                  feedbackHistory={feedbacks}
                  onCopyFeedback={handleCopyFeedback}
                />
                {/* 删除按钮 - 仅对真实数据（非Mock）显示 */}
                {profiles.length > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500 hover:bg-red-50"
                    onClick={() => handleDelete(newcomer.name, newcomer.id)}
                    disabled={deletingId === newcomer.id}
                    title="删除此新人"
                  >
                    {deletingId === newcomer.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                )}
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p>没有匹配的新人记录</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="list">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {filtered.map((n) => {
                  const risk = riskLevelConfig[n.riskLevel];
                  return (
                    <div
                      key={n.id}
                      className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors group relative"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-sm shrink-0">
                        {n.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{n.name}</span>
                          <Badge variant="outline" className="text-xs">{n.role}</Badge>
                          <Badge className={`text-xs ${risk?.bgColor} ${risk?.color}`}>
                            {risk?.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-1.5">
                          <Progress
                            value={n.progressPercent}
                            className="h-1.5 flex-1 max-w-[200px]"
                          />
                          <span className="text-xs text-muted-foreground">
                            {n.progressPercent}% · Day {n.currentDay}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted-foreground">
                          {n.completedTasks}/{n.totalTasks} 任务
                        </span>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                        {profiles.length > 0 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500"
                            onClick={() => handleDelete(n.name, n.id)}
                            disabled={deletingId === n.id}
                          >
                            {deletingId === n.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Summary */}
      <Card className="mt-8 animate-fade-in-up border-l-4 border-l-purple-500">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-purple-500" />
            本周辅导建议
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
              优先关注高风险新人，安排额外1v1沟通
            </li>
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
              Day 30 复盘节点临近，提前准备评估材料和反馈要点
            </li>
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
              游戏策划岗位新人AI工具掌握偏慢，建议组织专项辅导
            </li>
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
              更新反馈话术模板，提升沟通效率
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
