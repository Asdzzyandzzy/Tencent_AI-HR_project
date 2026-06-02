"use client";

import React from "react";
import { Switch } from "./ui/switch";
import { Brain, Database } from "lucide-react";
import { cn } from "@/lib/utils";

interface MockToggleProps {
  isMock: boolean;
  onToggle: (value: boolean) => void;
  className?: string;
}

export function MockToggle({ isMock, onToggle, className }: MockToggleProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border bg-card px-4 py-2.5",
        className
      )}
    >
      <div className="flex items-center gap-2">
        {isMock ? (
          <Database className="h-4 w-4 text-amber-500" />
        ) : (
          <Brain className="h-4 w-4 text-brand-500" />
        )}
        <span className="text-sm font-medium">
          {isMock ? "Mock 模式" : "AI 模式"}
        </span>
      </div>
      <Switch
        checked={!isMock}
        onCheckedChange={(v) => onToggle(!v)}
      />
      <span className="text-xs text-muted-foreground">
        {isMock ? "离线" : "在线"}
      </span>
    </div>
  );
}
