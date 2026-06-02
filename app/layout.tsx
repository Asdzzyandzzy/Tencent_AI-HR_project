import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "Growth Quest - AI Native 组织新人 90 天成长引擎",
  description:
    "面向 AI Native 组织新员工的 30-60-90 天学习路径设计器，帮助新人根据岗位、能力基础、AI使用水平和成长目标，生成个性化三阶段成长计划。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="relative flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t py-6 text-center text-xs text-muted-foreground">
            <div className="container">
              Growth Quest · AI Native 组织新人成长引擎 · Built with Next.js
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
