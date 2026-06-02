"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import {
  AlertTriangle,
  Target,
  MessageSquare,
  Copy,
  Check,
  Calendar,
  Zap,
  Cloud,
  HardDrive,
} from "lucide-react";
import type { MentorFeedback, NewcomerProgress } from "@/lib/types";
import { riskLevelConfig } from "@/lib/mock-data";
import { saveMentorFeedback, getCurrentStorageMode } from "@/lib/storage";
import { buildMentorCopilot } from "@/lib/ai-engine";

interface MentorCardProps {
  newcomer: NewcomerProgress;
  feedbackHistory?: MentorFeedback[];
  onCopyFeedback?: (text: string) => void;
}

export function MentorCard({ newcomer, feedbackHistory = [], onCopyFeedback }: MentorCardProps) {
  const [copied, setCopied] = React.useState(false);
  const [feedback, setFeedback] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState<"idle" | "saving" | "cloud" | "local">("idle");
  const risk = riskLevelConfig[newcomer.riskLevel];
  const copilot = buildMentorCopilot(newcomer, feedbackHistory);
  const ownHistory = feedbackHistory.filter((item) => item.newcomerName === newcomer.name).slice(0, 3);

  const handleCopy = () => {
    navigator.clipboard.writeText(newcomer.mentorFeedbackTemplate);
    setCopied(true);
    onCopyFeedback?.(newcomer.mentorFeedbackTemplate);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveFeedback = async () => {
    const content = feedback.trim() || newcomer.mentorFeedbackTemplate;
    setSaveStatus("saving");
    await saveMentorFeedback({
      id: `feedback-${Date.now()}`,
      newcomerId: newcomer.id,
      newcomerName: newcomer.name,
      content,
      createdAt: new Date().toISOString(),
      riskLevel: newcomer.riskLevel,
      needsHRIntervention: newcomer.riskLevel === "high",
    });
    const mode = getCurrentStorageMode();
    setSaveStatus(mode === "cloud" ? "cloud" : "local");
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setSaveStatus("idle");
    }, 2500);
  };

  const levelConfig: Record<string, string> = {
    beginner: "入门",
    intermediate: "进阶",
    advanced: "高级",
  };

  const levelColor: Record<string, string> = {
    beginner: "bg-blue-50 text-blue-700 border-blue-200",
    intermediate: "bg-purple-50 text-purple-700 border-purple-200",
    advanced: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-sm">
              {newcomer.avatar}
            </div>
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                {newcomer.name}
                <Badge variant="outline" className="text-xs">
                  {newcomer.role}
                </Badge>
              </CardTitle>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge className={risk?.bgColor + " " + risk?.color}>
                  {risk?.label}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Day {newcomer.currentDay} · {newcomer.completedTasks}/{newcomer.totalTasks} 任务
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 进度条 */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>整体进度</span>
            <span>{newcomer.progressPercent}%</span>
          </div>
          <Progress
            value={newcomer.progressPercent}
            indicatorClassName={
              newcomer.progressPercent >= 70
                ? "bg-emerald-500"
                : newcomer.progressPercent >= 40
                ? "bg-brand-500"
                : "bg-amber-500"
            }
          />
        </div>

        <Separator />

        {/* 本周关注点 */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Target className="h-4 w-4 text-brand-500" />
            <span className="text-sm font-semibold">本周关注点</span>
          </div>
          <ul className="space-y-1">
            {copilot.weeklyFocus.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-400 shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        {/* AI导师Copilot */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <MessageSquare className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-semibold">AI生成导师建议</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {copilot.feedbackAdvice}
          </p>
          {copilot.needsHRIntervention && (
            <Badge className="mt-2 bg-red-50 text-red-700">需要HR介入</Badge>
          )}
        </div>

        <Separator />

        {/* 1v1话题 */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Calendar className="h-4 w-4 text-purple-500" />
            <span className="text-sm font-semibold">推荐提问</span>
          </div>
          <ul className="space-y-1">
            {copilot.recommendedQuestions.map((topic, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
                {topic}
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Calendar className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-semibold">导师反馈历史</span>
          </div>
          {ownHistory.length ? (
            <div className="space-y-2">
              {ownHistory.map((item) => (
                <div key={item.id} className="rounded-lg bg-muted/40 p-2 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-muted-foreground">{new Date(item.createdAt).toLocaleDateString("zh-CN")}</span>
                    {item.needsHRIntervention && <Badge className="bg-red-50 text-red-700 text-[10px]">HR介入</Badge>}
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{item.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">暂无历史反馈，本周保存后会进入成长档案。</p>
          )}
        </div>

        <Separator />

        {/* AI工具掌握情况 */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Zap className="h-4 w-4 text-emerald-500" />
            <span className="text-sm font-semibold">AI工具掌握</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {newcomer.aiToolMastery.map((tool) => (
              <Badge
                key={tool.tool}
                variant="outline"
                className={levelColor[tool.level] || ""}
              >
                {tool.tool} · {levelConfig[tool.level] || tool.level}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* 可复制话术 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Copy className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-semibold">反馈话术模板</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 mr-1 text-emerald-500" />
                  已复制
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  复制
                </>
              )}
            </Button>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground leading-relaxed">
            {newcomer.mentorFeedbackTemplate}
          </div>
        </div>

        <Separator />

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold">导师反馈记录</span>
            {newcomer.riskLevel === "high" && (
              <Badge className="bg-red-50 text-red-700">建议HR介入</Badge>
            )}
          </div>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="记录本周观察、行动项和需要HR协助的情况"
            rows={3}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
          <Button variant="outline" size="sm" className="mt-2 w-full" onClick={handleSaveFeedback} disabled={saveStatus === "saving"}>
            {saved ? (
              <span className="flex items-center gap-1">
                {saveStatus === "cloud" ? <Cloud className="h-3 w-3 text-emerald-500" /> : <HardDrive className="h-3 w-3 text-amber-500" />}
                {saveStatus === "cloud" ? "已同步云端" : "已保存本地"}
              </span>
            ) : saveStatus === "saving" ? "保存中..." : "保存导师反馈"}
          </Button>
        </div>

        <div className="text-xs text-muted-foreground/60">
          最近沟通：{newcomer.lastCheckIn}
        </div>
      </CardContent>
    </Card>
  );
}
