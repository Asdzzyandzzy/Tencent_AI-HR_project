"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import {
  Target,
  ListChecks,
  Wrench,
  Package,
  ClipboardCheck,
  MessageSquare,
  BookOpen,
  Clock,
} from "lucide-react";
import type { StagePlan } from "@/lib/types";

interface StageCardProps {
  stage: StagePlan;
  index: number;
}

const stageColors = [
  "border-l-brand-500 bg-gradient-to-r from-brand-50/50 to-transparent",
  "border-l-amber-500 bg-gradient-to-r from-amber-50/50 to-transparent",
  "border-l-emerald-500 bg-gradient-to-r from-emerald-50/50 to-transparent",
];

const stageBadgeColors: Record<number, string> = {
  30: "bg-brand-100 text-brand-700 border-brand-200",
  60: "bg-amber-100 text-amber-700 border-amber-200",
  90: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const typeConfig: Record<string, { icon: React.ElementType; label: string; color: string }> = {
  learning: { icon: BookOpen, label: "学习", color: "bg-blue-50 text-blue-700 border-blue-200" },
  practice: { icon: Wrench, label: "实践", color: "bg-purple-50 text-purple-700 border-purple-200" },
  checkpoint: { icon: ClipboardCheck, label: "检查点", color: "bg-amber-50 text-amber-700 border-amber-200" },
};

export function StageCard({ stage, index }: StageCardProps) {
  return (
    <Card className={`border-l-4 ${stageColors[index % 3]} animate-fade-in-up`} style={{ animationDelay: `${index * 100}ms` }}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge className={stageBadgeColors[stage.stage] || "bg-muted"}>
                Day {stage.stage === 30 ? "1-30" : stage.stage === 60 ? "31-60" : "61-90"}
              </Badge>
              <Badge variant="outline">{stage.subtitle}</Badge>
            </div>
            <CardTitle className="text-xl flex items-center gap-2">
              <Target className="h-5 w-5 text-muted-foreground" />
              {stage.title}
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed max-w-3xl">
              <span className="font-medium text-foreground">阶段定位：</span>
              {stage.positioning}
              <br />
              <span className="font-medium text-foreground">阶段目标：</span>
              {stage.objective}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Section title="学习内容" icon={BookOpen}>
            <ul className="space-y-2">
              {stage.learningContent?.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="实战任务" icon={Wrench}>
            <ul className="space-y-2">
              {stage.practiceTasks?.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <Separator />

        {/* 任务列表 */}
        <Section title="成长任务编排" icon={ListChecks}>
          <div className="grid gap-3">
            {stage.tasks.map((task) => {
              const tc = typeConfig[task.type] || typeConfig.learning;
              const Icon = tc.icon;
              return (
                <div
                  key={task.id}
                  className="flex items-start gap-3 rounded-lg border bg-card p-3 hover:shadow-sm transition-shadow"
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${tc.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{task.title}</span>
                      <Badge variant="outline" className="text-xs shrink-0">
                        <Clock className="h-3 w-3 mr-1" />
                        {task.duration}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {task.description}
                    </p>
                    {task.resources && task.resources.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {task.resources.map((r) => (
                          <Badge key={r} variant="secondary" className="text-xs">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        <Separator />

        {/* AI 工具 */}
        <Section title="推荐AI工具" icon={Wrench}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stage.aiTools.map((tool) => (
              <div
                key={tool.name}
                className="rounded-lg border bg-muted/30 p-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-semibold text-sm">{tool.name}</span>
                  <Badge
                    variant="outline"
                    className={
                      tool.difficulty === "basic"
                        ? "border-green-200 text-green-700"
                        : tool.difficulty === "intermediate"
                        ? "border-amber-200 text-amber-700"
                        : "border-red-200 text-red-700"
                    }
                  >
                    {tool.difficulty === "basic" ? "基础" : tool.difficulty === "intermediate" ? "进阶" : "高级"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-1">{tool.description}</p>
                <p className="text-xs text-muted-foreground/70">
                  用途：{tool.useCase}
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Separator />

        {/* 交付物与评价 */}
        <div className="grid gap-6 sm:grid-cols-2">
          <Section title="交付物" icon={Package}>
            <div className="space-y-2">
              {stage.deliverables.map((d) => (
                <div key={d.name} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-brand-500 shrink-0" />
                  <div>
                    <span className="font-medium">{d.name}</span>
                    <span className="text-muted-foreground"> — {d.description}</span>
                    <span className="block text-xs text-muted-foreground/70">
                      格式：{d.format}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="评价标准" icon={ClipboardCheck}>
            <ul className="space-y-1.5">
              {stage.evaluationCriteria.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground">{c}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <Separator />

        {/* 导师检查问题 */}
        <Section title="导师检查问题" icon={MessageSquare}>
          <div className="space-y-2">
            {stage.mentorCheckQuestions.map((q) => (
              <div
                key={q.id}
                className="flex items-start gap-3 rounded-lg bg-brand-50/50 p-3 text-sm"
              >
                <MessageSquare className="h-4 w-4 text-brand-500 mt-0.5 shrink-0" />
                <div>
                  <Badge variant="outline" className="mb-1 text-xs">
                    {q.category}
                  </Badge>
                  <p className="text-foreground/80">{q.question}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </CardContent>
    </Card>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      </div>
      {children}
    </div>
  );
}
