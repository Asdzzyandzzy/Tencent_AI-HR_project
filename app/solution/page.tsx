"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  AlertCircle,
  Lightbulb,
  Brain,
  Settings,
  History,
  BarChart3,
  Copy,
  Check,
  Download,
  Sparkles,
} from "lucide-react";
import { mockSolutionDoc } from "@/lib/mock-data";

export default function SolutionPage() {
  const [copied, setCopied] = useState(false);

  const fullText = `# 成长副本（Growth Quest）方案说明

## 问题诊断
${mockSolutionDoc.problemDiagnosis}

## 方案设计
${mockSolutionDoc.solutionDesign}

## AI工具选型理由
${mockSolutionDoc.aiToolRationale}

## 关键配置
${mockSolutionDoc.keyConfiguration}

## 迭代记录
${mockSolutionDoc.iterationLog.map((l) => `- ${l}`).join("\n")}

## 效果评估
${mockSolutionDoc.effectivenessEvaluation}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([fullText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Growth-Quest-方案说明.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const wordCount = fullText.replace(/\s/g, "").length;

  return (
    <div className="container py-8 md:py-12 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <Badge className="mb-1 bg-rose-50 text-rose-700 border-rose-200">
            方案说明
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="h-7 w-7 text-rose-500" />
            方案说明
          </h1>
          <p className="text-muted-foreground mt-1">
            可直接用于提交说明的完整方案文档
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {wordCount} 字
          </Badge>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-1.5 text-emerald-500" />
                已复制
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-1.5" />
                一键复制方案说明
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-1.5" />
            导出
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* 问题诊断 */}
        <Card className="animate-fade-in-up border-l-4 border-l-red-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5 text-red-500" />
              问题诊断
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {mockSolutionDoc.problemDiagnosis}
            </p>
          </CardContent>
        </Card>

        {/* 方案设计 */}
        <Card className="animate-fade-in-up animate-delay-100 border-l-4 border-l-brand-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lightbulb className="h-5 w-5 text-brand-500" />
              方案设计
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {mockSolutionDoc.solutionDesign}
            </p>
          </CardContent>
        </Card>

        {/* AI工具选型 */}
        <Card className="animate-fade-in-up animate-delay-200 border-l-4 border-l-purple-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Brain className="h-5 w-5 text-purple-500" />
              AI工具选型理由
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {mockSolutionDoc.aiToolRationale}
            </p>
          </CardContent>
        </Card>

        {/* 关键配置 */}
        <Card className="animate-fade-in-up animate-delay-300 border-l-4 border-l-emerald-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Settings className="h-5 w-5 text-emerald-500" />
              关键配置
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {mockSolutionDoc.keyConfiguration}
            </p>
          </CardContent>
        </Card>

        {/* 迭代记录 */}
        <Card className="animate-fade-in-up animate-delay-400 border-l-4 border-l-amber-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <History className="h-5 w-5 text-amber-500" />
              迭代记录
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {mockSolutionDoc.iterationLog.map((log, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                  {log}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* 效果评估 */}
        <Card className="animate-fade-in-up animate-delay-500 border-l-4 border-l-rose-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5 text-rose-500" />
              效果评估
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {mockSolutionDoc.effectivenessEvaluation}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Summary */}
      <Card className="mt-8 animate-fade-in-up bg-gradient-to-r from-brand-50 to-purple-50 border-brand-100">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-brand-500 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold mb-1">方案概要</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                成长副本（Growth Quest）是一套面向AI Native组织新员工的30-60-90天成长引擎，
                通过AI生成个性化三阶段培养计划，帮助新人快速适应组织、掌握AI工具并独立产出。
                系统提供新人工作台、导师工作台、HR工作台，成长地图统一为单一视角，支持离线Mock模式和安全AI调用，
                已在游戏策划、AI产品经理、前端工程师、游戏运营四个岗位上完成模板构建。
              </p>
              <div className="flex gap-2 mt-3">
                <Badge className="bg-white">v0.5</Badge>
                <Badge className="bg-white">Next.js</Badge>
                <Badge className="bg-white">腾讯TokenHub</Badge>
                <Badge className="bg-white">Mock-first</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
