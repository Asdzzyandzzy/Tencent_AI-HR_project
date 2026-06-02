"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { CheckCircle2, Circle, Clock, PlayCircle } from "lucide-react";
import type { Milestone } from "@/lib/types";

interface TimelineProps {
  milestones: Milestone[];
  className?: string;
}

const typeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  onboarding: { icon: PlayCircle, color: "text-blue-500" },
  learning: { icon: Clock, color: "text-purple-500" },
  practice: { icon: PlayCircle, color: "text-amber-500" },
  review: { icon: CheckCircle2, color: "text-emerald-500" },
  delivery: { icon: CheckCircle2, color: "text-brand-500" },
};

const statusIcon = {
  completed: CheckCircle2,
  "in-progress": PlayCircle,
  upcoming: Circle,
};

const statusColor = {
  completed: "text-emerald-500",
  "in-progress": "text-brand-500 animate-pulse",
  upcoming: "text-muted-foreground/40",
};

export function Timeline({ milestones, className }: TimelineProps) {
  return (
    <div className={cn("relative", className)}>
      {/* Vertical line */}
      <div className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-brand-200 via-brand-100 to-muted" />

      <div className="space-y-8">
        {milestones.map((milestone, index) => {
          const tc = typeConfig[milestone.type] || typeConfig.learning;
          const StatusIcon = statusIcon[milestone.status];
          const sc = statusColor[milestone.status];

          return (
            <div
              key={milestone.day}
              className="relative pl-12 animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Node */}
              <div
                className={cn(
                  "absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-background",
                  milestone.status === "completed"
                    ? "border-emerald-500"
                    : milestone.status === "in-progress"
                    ? "border-brand-500 shadow-[0_0_12px_rgba(76,110,245,0.3)]"
                    : "border-muted-foreground/20"
                )}
              >
                <StatusIcon className={cn("h-5 w-5", sc)} />
              </div>

              {/* Content */}
              <div className="flex flex-col gap-1.5 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-mono text-xs",
                      milestone.status === "completed"
                        ? "border-emerald-200 text-emerald-700"
                        : milestone.status === "in-progress"
                        ? "border-brand-200 text-brand-700"
                        : "border-muted text-muted-foreground"
                    )}
                  >
                    Day {milestone.day}
                  </Badge>
                  <span className="font-semibold text-sm">{milestone.title}</span>
                  <Badge variant="secondary" className="text-xs">
                    {milestone.status === "completed"
                      ? "已完成"
                      : milestone.status === "in-progress"
                      ? "进行中"
                      : "待开始"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground max-w-xl">
                  {milestone.description}
                </p>
                {milestone.deliverables && milestone.deliverables.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {milestone.deliverables.map((d) => (
                      <Badge key={d} variant="outline" className="text-xs bg-muted/30">
                        {d}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
