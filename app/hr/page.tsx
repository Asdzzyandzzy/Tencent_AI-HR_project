"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { GrowthLineChart, GrowthBarChart } from "@/components/growth-chart";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  Users,
  TrendingUp,
  AlertTriangle,
  Target,
  Zap,
  Lightbulb,
  Cloud,
  HardDrive,
  Loader2,
  Trash2,
  RefreshCw,
  UserX,
} from "lucide-react";
import type { GrowthMapRecord, MentorFeedback, NewcomerProfile, NewcomerProgress } from "@/lib/types";
import { mockHRDashboard, mockMilestones, mockNewcomerProgressList, riskLevelConfig, roleLabels } from "@/lib/mock-data";
import { getUserProfiles, getCurrentStorageMode, deleteNewcomerData, getGrowthMapByProfile, calculateGrowthMapProgress, getMentorFeedbacks } from "@/lib/storage";
import { buildHRCopilot } from "@/lib/ai-engine";
import { assessGrowthRisk } from "@/lib/risk";

export default function HRDashboardPage() {
  const [storageMode, setStorageMode] = useState<string>("local");
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<(NewcomerProfile & { id: string; createdAt: string; updatedAt: string })[]>([]);
  const [growthMaps, setGrowthMaps] = useState<GrowthMapRecord[]>([]);
  const [feedbacks, setFeedbacks] = useState<MentorFeedback[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
      console.log(`[HR看板] 已加载 ${p.length} 个画像, ${maps.length} 张成长地图, ${fb.length} 条反馈`);
    } catch (err) {
      console.warn("[HR看板] 数据加载失败:", err);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (profileName: string, profileId: string) => {
    if (!confirm(`确定要删除「${profileName}」的所有数据吗？此操作不可撤销。`)) return;
    setDeletingId(profileId);
    try {
      await deleteNewcomerData(profileName, profileId);
      await loadData();
      console.log(`[HR看板] 已删除: ${profileName}`);
    } catch (err) {
      console.error("[HR看板] 删除失败:", err);
    }
    setDeletingId(null);
  };

  const d = mockHRDashboard;
  const hrNewcomers: NewcomerProgress[] = profiles.length > 0
    ? profiles.map((profile, index) => {
        const ref = mockNewcomerProgressList[index % mockNewcomerProgressList.length];
        const map = growthMaps.find((item) => item.profileId === profile.id || item.profileName === profile.name);
        const progress = calculateGrowthMapProgress(map?.milestones || []);
        const relatedFeedbacks = feedbacks.filter((item) => item.newcomerId === profile.id || item.newcomerName === profile.name);
        const risk = assessGrowthRisk({
          profile,
          completionRate: progress.progressPercent,
          mentorFeedbacks: relatedFeedbacks,
        });
        return {
          ...ref,
          id: profile.id,
          name: profile.name,
          avatar: profile.name.charAt(0),
          role: roleLabels[profile.roleDirection] || profile.roleDirection,
          currentDay: progress.currentDay,
          totalTasks: progress.totalTasks,
          completedTasks: progress.completedTasks,
          progressPercent: progress.progressPercent,
          riskLevel: risk.level,
        };
      })
    : mockNewcomerProgressList;

  const lowRiskCount = hrNewcomers.filter((item) => item.riskLevel === "low").length;
  const mediumRiskCount = hrNewcomers.filter((item) => item.riskLevel === "medium").length;
  const highRiskCount = hrNewcomers.filter((item) => item.riskLevel === "high").length;
  const averageCompletionRate = Math.round(
    hrNewcomers.reduce((sum, item) => sum + item.progressPercent, 0) / Math.max(hrNewcomers.length, 1)
  );
  const hrCopilot = buildHRCopilot(hrNewcomers);
  const stageDistribution = [
    { stage: "新手村", count: hrNewcomers.filter((item) => item.currentDay <= 30).length },
    { stage: "协作副本", count: hrNewcomers.filter((item) => item.currentDay > 30 && item.currentDay <= 60).length },
    { stage: "Boss战", count: hrNewcomers.filter((item) => item.currentDay > 60).length },
  ];
  const riskRanking = [...hrNewcomers].sort((a, b) => {
    const rank = { high: 3, medium: 2, low: 1 };
    return rank[b.riskLevel] - rank[a.riskLevel] || a.progressPercent - b.progressPercent;
  });

  // 真实数据覆盖 Mock 统计
  const realTotal = profiles.length > 0 ? profiles.length : d.totalNewcomers;
  const realRoleDist = profiles.length > 0
    ? (() => {
        const map: Record<string, { count: number; avgProgress: number }> = {};
        profiles.forEach(p => {
          const role = roleLabels[p.roleDirection] || p.roleDirection;
          if (!map[role]) map[role] = { count: 0, avgProgress: 0 };
          map[role].count++;
        });
        return Object.entries(map).map(([role, data]) => ({
          role,
          count: data.count,
          avgProgress: Math.round(
            hrNewcomers
              .filter((item) => item.role === role)
              .reduce((sum, item) => sum + item.progressPercent, 0) / Math.max(data.count, 1)
          ),
        }));
      })()
    : d.roleDistribution;

  if (loading) {
    return (
      <div className="container py-20 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-brand-500 mx-auto mb-4" />
        <p className="text-muted-foreground">正在从云端加载HR看板数据...</p>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <Badge className="mb-1 bg-emerald-50 text-emerald-700 border-emerald-200">
            HR 看板
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-emerald-500" />
            HR 看板
          </h1>
          <p className="text-muted-foreground mt-1">
            组织级新人培养数据分析与管理建议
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

      {/* Top Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="新人总数"
          value={realTotal}
          description="全组织在培新人"
          icon={Users}
          colorClass="text-emerald-600"
        />
        <StatCard
          title="平均完成率"
          value={`${averageCompletionRate}%`}
          icon={TrendingUp}
          trend="up"
          trendValue="+3%"
          colorClass="text-brand-600"
        />
        <StatCard
          title="高风险人数"
          value={highRiskCount}
          description="需要HR与导师共建干预"
          icon={AlertTriangle}
          colorClass="text-red-600"
        />
        <StatCard
          title="中/低风险人数"
          value={`${mediumRiskCount}/${lowRiskCount}`}
          description="中风险 / 低风险"
          icon={AlertTriangle}
          colorClass="text-amber-600"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-8 animate-fade-in-up">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              风险排行榜
            </CardTitle>
            <CardDescription>用于HR判断哪些新人需要优先介入</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {riskRanking.map((item) => {
              const risk = riskLevelConfig[item.riskLevel];
              return (
                <div key={item.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted font-medium">{item.avatar}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{item.name}</span>
                      <Badge variant="outline" className="text-xs">{item.role}</Badge>
                      <Badge className={`${risk.bgColor} ${risk.color} text-xs`}>{risk.label}</Badge>
                    </div>
                    <Progress value={item.progressPercent} className="mt-2 h-1.5" />
                  </div>
                  <span className="text-xs text-muted-foreground">{item.progressPercent}%</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="h-5 w-5 text-purple-500" />
              成长阶段分布
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stageDistribution.map((item) => (
              <div key={item.stage}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{item.stage}</span>
                  <span className="text-muted-foreground">{item.count}人</span>
                </div>
                <Progress value={(item.count / Math.max(hrNewcomers.length, 1)) * 100} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-8 animate-fade-in-up">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">组织风险</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {hrCopilot.orgRisks.map((item) => (
              <p key={item} className="text-sm text-muted-foreground">{item}</p>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">培养短板</CardTitle>
            <CardDescription>覆盖 {realRoleDist.length} 个在培岗位</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {hrCopilot.capabilityGaps.map((item) => (
              <p key={item} className="text-sm text-muted-foreground">{item}</p>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">培训建议</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {hrCopilot.trainingSuggestions.map((item) => (
              <p key={item} className="text-sm text-muted-foreground">{item}</p>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 真实数据新人列表 */}
      {profiles.length > 0 && (
        <Card className="mb-8 animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-emerald-500" />
              在培新人列表
              <Badge variant="secondary" className="ml-2">{profiles.length}人</Badge>
            </CardTitle>
            <CardDescription>从云端数据库加载的真实数据</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium text-muted-foreground">姓名</th>
                    <th className="pb-2 font-medium text-muted-foreground">岗位</th>
                    <th className="pb-2 font-medium text-muted-foreground">阶段</th>
                    <th className="pb-2 font-medium text-muted-foreground">AI水平</th>
                    <th className="pb-2 font-medium text-muted-foreground">创建时间</th>
                    <th className="pb-2 font-medium text-muted-foreground">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => {
                    return (
                      <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="py-2.5 font-medium">{p.name}</td>
                        <td className="py-2.5">{roleLabels[p.roleDirection] || p.roleDirection}</td>
                        <td className="py-2.5">
                          <Badge variant="outline" className="text-xs">
                            {p.currentStage === "fresh-graduate" ? "校招" : p.currentStage === "intern" ? "实习" : "转岗"}
                          </Badge>
                        </td>
                        <td className="py-2.5">{p.aiLevel}</td>
                        <td className="py-2.5 text-muted-foreground text-xs">
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString("zh-CN") : "-"}
                        </td>
                        <td className="py-2.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-muted-foreground hover:text-red-500 hover:bg-red-50"
                            onClick={() => handleDelete(p.name, p.id)}
                            disabled={deletingId === p.id}
                          >
                            {deletingId === p.id ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3 mr-1" />
                            )}
                            删除
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {profiles.length === 0 && !loading && (
        <Card className="mb-8 border-dashed border-2 border-muted-foreground/20">
          <CardContent className="py-8 text-center">
            <UserX className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium text-muted-foreground">还没有新人数据</p>
            <p className="text-sm text-muted-foreground mt-1">当前显示的是演示数据。请在「新人画像」页面创建真实数据。</p>
          </CardContent>
        </Card>
      )}

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2 mb-8 animate-fade-in-up">
        {/* Weekly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-brand-500" />
              周度成长趋势
            </CardTitle>
            <CardDescription>过去8周新人平均进度变化</CardDescription>
          </CardHeader>
          <CardContent>
            <GrowthLineChart
              data={d.weeklyTrend}
              dataKey="avgProgress"
              xKey="week"
              color="#4c6ef5"
              height={250}
            />
          </CardContent>
        </Card>

        {/* Role Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-500" />
              岗位分布与进度
            </CardTitle>
            <CardDescription>各岗位新人数量与平均完成率</CardDescription>
          </CardHeader>
          <CardContent>
            <GrowthBarChart
              data={realRoleDist}
              bars={[
                { dataKey: "avgProgress", color: "#4c6ef5", name: "平均进度(%)" },
                { dataKey: "count", color: "#a78bfa", name: "人数" },
              ]}
              xKey="role"
              height={250}
            />
          </CardContent>
        </Card>
      </div>

      {/* AI Tool Mastery */}
      <Card className="mb-8 animate-fade-in-up">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            AI工具掌握情况
          </CardTitle>
          <CardDescription>全组织新人AI工具能力分布</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-muted-foreground">工具</th>
                  <th className="pb-3 font-medium text-muted-foreground">入门</th>
                  <th className="pb-3 font-medium text-muted-foreground">进阶</th>
                  <th className="pb-3 font-medium text-muted-foreground">高级</th>
                  <th className="pb-3 font-medium text-muted-foreground">掌握率</th>
                </tr>
              </thead>
              <tbody>
                {d.aiToolMasteryOverview.map((tool) => {
                  const total = tool.beginnerCount + tool.intermediateCount + tool.advancedCount;
                  const masteryRate = Math.round(
                    ((tool.intermediateCount + tool.advancedCount) / total) * 100
                  );
                  return (
                    <tr key={tool.tool} className="border-b last:border-0">
                      <td className="py-3 font-medium">{tool.tool}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={(tool.beginnerCount / total) * 100}
                            className="h-1.5 w-16"
                            indicatorClassName="bg-blue-400"
                          />
                          <span className="text-xs text-muted-foreground">
                            {tool.beginnerCount}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={(tool.intermediateCount / total) * 100}
                            className="h-1.5 w-16"
                            indicatorClassName="bg-purple-400"
                          />
                          <span className="text-xs text-muted-foreground">
                            {tool.intermediateCount}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={(tool.advancedCount / total) * 100}
                            className="h-1.5 w-16"
                            indicatorClassName="bg-emerald-400"
                          />
                          <span className="text-xs text-muted-foreground">
                            {tool.advancedCount}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge
                          className={
                            masteryRate >= 60
                              ? "bg-emerald-50 text-emerald-700"
                              : masteryRate >= 30
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                          }
                        >
                          {masteryRate}%
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Organization Suggestions */}
      <Card className="animate-fade-in-up border-l-4 border-l-emerald-500">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-emerald-500" />
            组织层面建议
          </CardTitle>
          <CardDescription>基于数据分析的管理建议</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {d.orgSuggestions.map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-lg bg-muted/30 p-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                  {i + 1}
                </span>
                <p className="text-sm text-muted-foreground leading-relaxed">{s}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
