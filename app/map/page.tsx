"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Cloud,
  HardDrive,
  Loader2,
  Map,
  Plus,
  Save,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import type { GrowthMapRecord, Milestone, NewcomerProfile } from "@/lib/types";
import { mockMilestones, roleLabels } from "@/lib/mock-data";
import {
  calculateGrowthMapProgress,
  getCurrentStorageMode,
  getGrowthMapByProfile,
  getUserProfiles,
  saveGrowthMap,
} from "@/lib/storage";

const typeLabels: Record<Milestone["type"], string> = {
  onboarding: "入职融入",
  learning: "学习训练",
  practice: "实战任务",
  review: "阶段复盘",
  delivery: "交付验收",
};

const statusLabels: Record<Milestone["status"], string> = {
  completed: "已完成",
  "in-progress": "进行中",
  upcoming: "待开始",
};

const statusClass: Record<Milestone["status"], string> = {
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "in-progress": "bg-amber-50 text-amber-700 border-amber-200",
  upcoming: "bg-slate-50 text-slate-600 border-slate-200",
};

export default function MapPage() {
  const [profiles, setProfiles] = useState<(NewcomerProfile & { id: string; createdAt: string; updatedAt: string })[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [growthMap, setGrowthMap] = useState<GrowthMapRecord | null>(null);
  const [storageMode, setStorageMode] = useState<string>("local");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    day: "1",
    title: "",
    description: "",
    type: "practice" as Milestone["type"],
  });

  const selectedProfile = useMemo(
    () => profiles.find((item) => item.id === selectedProfileId) || profiles[0],
    [profiles, selectedProfileId]
  );

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setStorageMode(getCurrentStorageMode() === "cloud" ? "cloud" : "local");
    try {
      const loadedProfiles = await getUserProfiles();
      setProfiles(loadedProfiles);
      const first = loadedProfiles[0];
      if (first) {
        setSelectedProfileId((current) => current || first.id);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  useEffect(() => {
    if (!selectedProfile) {
      setGrowthMap(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getGrowthMapByProfile(selectedProfile.id, selectedProfile.name, mockMilestones)
      .then((record) => {
        if (!cancelled) setGrowthMap(record);
      })
      .finally(() => {
        if (!cancelled) {
          setStorageMode(getCurrentStorageMode() === "cloud" ? "cloud" : "local");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedProfile]);

  const stats = calculateGrowthMapProgress(growthMap?.milestones || []);
  const milestones = useMemo(
    () => [...(growthMap?.milestones || [])].sort((a, b) => a.day - b.day),
    [growthMap]
  );

  async function persist(nextMilestones: Milestone[]) {
    if (!growthMap) return;
    setSaving(true);
    const nextRecord: GrowthMapRecord = {
      ...growthMap,
      milestones: nextMilestones,
      updatedAt: new Date().toISOString(),
    };
    setGrowthMap(nextRecord);
    try {
      await saveGrowthMap(nextRecord);
      setStorageMode(getCurrentStorageMode() === "cloud" ? "cloud" : "local");
    } finally {
      setSaving(false);
    }
  }

  function updateStatus(id: string | undefined, status: Milestone["status"]) {
    if (!id || !growthMap) return;
    const next = growthMap.milestones.map((item) => {
      if (item.id === id) return { ...item, status };
      if (status === "in-progress" && item.status === "in-progress") return { ...item, status: "upcoming" as const };
      return item;
    });
    persist(next);
  }

  function removeTask(id: string | undefined) {
    if (!id || !growthMap) return;
    if (!confirm("确定取消这个成长任务吗？取消后会从该新人的成长地图中移除。")) return;
    persist(growthMap.milestones.filter((item) => item.id !== id));
  }

  function addTask() {
    if (!growthMap) return;
    const day = Math.min(90, Math.max(1, Number(form.day) || 1));
    const title = form.title.trim();
    const description = form.description.trim();
    if (!title || !description) return;

    const nextTask: Milestone = {
      id: `milestone-${Date.now()}`,
      day,
      title,
      description,
      type: form.type,
      status: "upcoming",
      deliverables: [],
    };
    persist([...growthMap.milestones, nextTask]);
    setForm({ day: String(day), title: "", description: "", type: "practice" });
  }

  if (loading && !growthMap) {
    return (
      <div className="container py-20 text-center">
        <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-amber-500" />
        <p className="text-muted-foreground">正在加载个人成长地图...</p>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="container py-8 md:py-12">
        <Card className="border-dashed">
          <CardHeader>
            <Badge className="mb-1 w-fit bg-amber-50 text-amber-700 border-amber-200">成长地图</Badge>
            <CardTitle className="flex items-center gap-2">
              <Map className="h-6 w-6 text-amber-500" />
              还没有可管理的新人
            </CardTitle>
            <CardDescription>
              成长地图现在按新人独立保存。请先创建新人画像，再为每个人维护任务、完成状态和90天进度。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/profile">创建新人画像</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8 animate-fade-in">
        <div>
          <Badge className="mb-1 bg-amber-50 text-amber-700 border-amber-200">
            新手村 → 协作副本 → Boss战
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Map className="h-7 w-7 text-amber-500" />
            个人成长地图
          </h1>
          <p className="text-muted-foreground mt-1">
            为每位新人独立维护90天任务、完成状态和阶段进度，并同步到导师与HR看板。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={storageMode === "cloud" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"}>
            {storageMode === "cloud" ? <Cloud className="h-3 w-3 mr-1" /> : <HardDrive className="h-3 w-3 mr-1" />}
            {storageMode === "cloud" ? "云端同步" : "本地持久化"}
          </Badge>
          {saving && (
            <Badge variant="outline">
              <Save className="h-3 w-3 mr-1 animate-pulse" />
              保存中
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">选择新人</CardTitle>
              <CardDescription>每个人拥有独立成长地图</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => setSelectedProfileId(profile.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    selectedProfile?.id === profile.id ? "border-amber-300 bg-amber-50" : "hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{profile.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {roleLabels[profile.roleDirection] || profile.roleDirection}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {profile.goalIn90Days || "待补充90天目标"}
                  </p>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">新增任务</CardTitle>
              <CardDescription>任务会保存到当前新人地图</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={form.day}
                  onChange={(event) => setForm((current) => ({ ...current, day: event.target.value }))}
                  type="number"
                  min={1}
                  max={90}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Day"
                />
                <select
                  value={form.type}
                  onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as Milestone["type"] }))}
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {Object.entries(typeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="任务标题"
              />
              <textarea
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="任务说明，例如：用AI完成一次竞品拆解并产出可复用模板"
              />
              <Button className="w-full" onClick={addTask} disabled={!form.title.trim() || !form.description.trim() || saving}>
                <Plus className="mr-1.5 h-4 w-4" />
                添加到成长地图
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.progressPercent}%</div>
                  <p className="text-xs text-muted-foreground">整体进度</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.completedTasks}</div>
                  <p className="text-xs text-muted-foreground">已完成</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.inProgressTasks}</div>
                  <p className="text-xs text-muted-foreground">进行中</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">Day {stats.currentDay}</div>
                  <p className="text-xs text-muted-foreground">{stats.currentStage}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{selectedProfile?.name} 的90天成长进度</span>
                  <span className="text-muted-foreground">{stats.completedTasks}/{stats.totalTasks} 任务</span>
                </div>
                <Progress
                  value={stats.progressPercent}
                  className="h-3"
                  indicatorClassName={
                    stats.progressPercent >= 70
                      ? "bg-emerald-500"
                      : stats.progressPercent >= 30
                      ? "bg-brand-500"
                      : "bg-amber-500"
                  }
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Day 1</span>
                  <span>Day 30 新手村</span>
                  <span>Day 60 协作副本</span>
                  <span>Day 90 Boss战</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-brand-500" />
                可操作任务地图
              </CardTitle>
              <CardDescription>
                完成、设为进行中或取消任务后，导师看板和HR看板会按当前新人地图重新计算。
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {milestones.map((item) => (
                <div key={item.id} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">Day {item.day}</Badge>
                        <Badge variant="outline" className={statusClass[item.status]}>{statusLabels[item.status]}</Badge>
                        <Badge variant="secondary" className="text-xs">{typeLabels[item.type]}</Badge>
                      </div>
                      <h3 className="mt-2 font-semibold">{item.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                      {item.deliverables && item.deliverables.length > 0 && (
                        <p className="mt-2 text-xs text-muted-foreground">
                          交付物：{item.deliverables.join("、")}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      {item.status !== "completed" ? (
                        <Button size="sm" onClick={() => updateStatus(item.id, "completed")} disabled={saving}>
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                          完成
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(item.id, "upcoming")} disabled={saving}>
                          取消完成
                        </Button>
                      )}
                      {item.status !== "in-progress" && item.status !== "completed" && (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(item.id, "in-progress")} disabled={saving}>
                          设为进行中
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="text-muted-foreground hover:bg-red-50 hover:text-red-600" onClick={() => removeTask(item.id)} disabled={saving}>
                        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                        取消任务
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {milestones.length === 0 && (
                <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                  当前新人还没有成长任务，请从左侧添加第一项任务。
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
