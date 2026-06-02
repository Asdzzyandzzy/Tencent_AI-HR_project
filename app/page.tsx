"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  ArrowRight,
  Brain,
  Layers,
  Eye,
  Rocket,
  Users,
  BarChart3,
  Star,
  Zap,
  TrendingUp,
  Shield,
  Archive,
} from "lucide-react";
import { seedReviewDemoData } from "@/lib/review-demo";

export default function HomePage() {
  const router = useRouter();
  const [seedingDemo, setSeedingDemo] = useState(false);

  async function enterReviewMode() {
    setSeedingDemo(true);
    try {
      await seedReviewDemoData();
      router.push("/growth-path");
    } finally {
      setSeedingDemo(false);
    }
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-grid opacity-[0.03]" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand-50 to-transparent" />

        <div className="container relative py-20 md:py-32">
          <div className="mx-auto max-w-4xl text-center space-y-6">
            {/* Badge */}
            <div className="animate-fade-in">
              <Badge className="bg-brand-50 text-brand-700 border-brand-200 px-4 py-1.5 text-sm">
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                AI Native 组织新人培养解决方案
              </Badge>
            </div>

            {/* Title */}
            <h1 className="animate-fade-in-up text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight">
              <span className="gradient-text">成长副本</span>
              <br />
              <span className="text-foreground">Growth Quest</span>
            </h1>

            {/* Subtitle */}
            <p className="animate-fade-in-up animate-delay-100 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              AI Native 游戏组织新人
              <span className="font-semibold text-foreground"> 90 天成长引擎</span>
              <br />
              从新手村认知建模，到协作副本人机协同，再到Boss战独立交付
            </p>

            {/* CTA */}
            <div className="animate-fade-in-up animate-delay-200 flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link href="/profile">
                <Button size="xl" variant="gradient" className="group">
                  <Rocket className="h-5 w-5 mr-2 group-hover:rotate-12 transition-transform" />
                  开始生成成长路径
                  <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button size="xl" variant="outline" onClick={enterReviewMode} disabled={seedingDemo}>
                <Sparkles className="h-5 w-5 mr-2" />
                {seedingDemo ? "正在准备评审数据..." : "进入 3 分钟评审模式"}
              </Button>
              <Link href="/solution">
                <Button size="xl" variant="outline">
                  了解更多
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Cards */}
      <section className="container py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight">核心价值</h2>
          <p className="text-muted-foreground mt-2">
            专为游戏行业 AI Native 组织设计的新人培养体系
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Brain,
              title: "游戏AI协作能力养成",
              description:
                "围绕策划、产品、工程、运营等游戏岗位，训练新人把AI用于分析、创意、原型、代码和复盘。",
              color: "from-brand-500 to-cyan-600",
              features: ["岗位化AI工具链", "人机分工校验", "产出留痕复盘"],
            },
            {
              icon: Layers,
              title: "30-60-90成长副本",
              description:
                "30天新手村、60天协作副本、90天Boss战，用企业级语言包装游戏化成长节奏。",
              color: "from-amber-500 to-red-500",
              features: ["阶段定位清晰", "交付物追踪", "导师检查点"],
            },
            {
              icon: Eye,
              title: "导师/HR可追踪看板",
              description:
                "标准化导师带教与HR组织看板，沉淀反馈、风险原因和跨岗位成长差异。",
              color: "from-emerald-500 to-emerald-700",
              features: ["风险预警系统", "导师反馈保存", "组织级改进建议"],
            },
          ].map((card, i) => (
            <Card
              key={i}
              className="group relative overflow-hidden border-2 border-transparent hover:border-brand-100 transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${card.color}`} />
              <CardHeader>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${card.color} text-white shadow-lg mb-3 group-hover:scale-110 transition-transform`}
                >
                  <card.icon className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl">{card.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {card.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {card.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Star className="h-3.5 w-3.5 text-brand-400 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-muted/30 border-y">
        <div className="container py-16">
          <div className="grid gap-8 md:grid-cols-4 text-center">
            {[
              { value: "30-60-90", label: "天三阶段模型", icon: Layers },
              { value: "4", label: "核心岗位副本", icon: Users },
              { value: "100%", label: "离线可用", icon: Shield },
              { value: "实时", label: "AI生成能力", icon: Zap },
            ].map((stat, i) => (
              <div
                key={i}
                className="animate-fade-in-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <stat.icon className="h-8 w-8 mx-auto mb-3 text-brand-500" />
                <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="container py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight">快速入口</h2>
          <p className="text-muted-foreground mt-2">选择功能入口，开始体验</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/profile",
              icon: Rocket,
              title: "新人入口",
              desc: "填写画像，生成专属成长路径",
              color: "bg-brand-50 text-brand-600",
            },
            {
              href: "/mentor",
              icon: Users,
              title: "导师入口",
              desc: "查看新人进度与风险预警",
              color: "bg-purple-50 text-purple-600",
            },
            {
              href: "/hr",
              icon: BarChart3,
              title: "HR入口",
              desc: "组织级数据分析与管理建议",
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              href: "/map",
              icon: TrendingUp,
              title: "成长地图",
              desc: "新手村到Boss战的时间轴",
              color: "bg-amber-50 text-amber-600",
            },
            {
              href: "/archive",
              icon: Archive,
              title: "成长档案",
              desc: "画像、风险、反馈和轨迹沉淀",
              color: "bg-cyan-50 text-cyan-600",
            },
            {
              href: "/growth-path",
              icon: Layers,
              title: "路径示例",
              desc: "查看内置三阶段成长计划",
              color: "bg-blue-50 text-blue-600",
            },
            {
              href: "/solution",
              icon: Sparkles,
              title: "方案说明",
              desc: "了解系统设计理念与架构",
              color: "bg-rose-50 text-rose-600",
            },
          ].map((link, i) => (
            <Link
              key={i}
              href={link.href}
              className="group rounded-xl border bg-card p-6 hover:shadow-lg hover:border-brand-200 transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${link.color} mb-3 group-hover:scale-110 transition-transform`}>
                <link.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold mb-1">{link.title}</h3>
              <p className="text-sm text-muted-foreground">{link.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
