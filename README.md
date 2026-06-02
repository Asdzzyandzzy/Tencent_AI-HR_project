# Growth Quest

腾讯 AI-HR Demo 课题项目：面向游戏行业新人的 90 天成长路径设计工具。

这个项目把新人入职后的学习、实践、导师反馈和 HR 观察放在同一个流程里。新人先填写岗位方向、AI 基础、当前困惑和 90 天目标，系统会生成一条 30-60-90 天的成长路径；导师和 HR 可以从不同视角查看进度、风险和反馈记录。

## 项目背景

AI Native 组织里的新人培养，难点不只是“会不会用 AI 工具”，而是能不能把 AI 放进真实业务里，完成可检查、可复盘的产出。

Growth Quest 的设计思路是：

- 30 天：建立业务认知、AI 工具链和基本协作习惯
- 60 天：进入真实任务，练习人机协作和跨角色对齐
- 90 天：独立交付一个可评估的 AI 协作项目，并留下复盘材料

项目默认使用 Mock 数据，可以离线演示；也保留了真实 AI 接口和 CloudBase 数据持久化的接入位置。

## 主要功能

- 新人画像：姓名、岗位方向、当前阶段、AI 基础、主要困惑、目标能力和 90 天目标
- 成长路径：按岗位生成 30-60-90 天任务、交付物、导师检查点和评价标准
- 成长档案：沉淀新人画像、最近计划、风险等级、导师反馈和成长轨迹
- 导师工作台：查看新人进度、风险、关注点，并保存结构化反馈
- HR 工作台：查看组织层面的新人数量、平均完成率、高风险人数、岗位分布和改进建议
- 风险预警：根据 AI 基础、目标能力数量、困惑类型、完成率和反馈记录估算风险
- Mock-first：默认不依赖真实模型，便于评审、演示和静态部署

## 技术栈

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui 风格基础组件
- lucide-react
- recharts
- CloudBase JS SDK

## 本地运行

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。

如果在 Windows PowerShell 遇到 `npm.ps1` 执行策略限制，可以用：

```bash
cmd /c npm run dev
cmd /c npm run build
```

## 环境变量

复制 `.env.example` 为 `.env.local`：

```env
NEXT_PUBLIC_MAAS_API_KEY=
NEXT_PUBLIC_USE_MOCK=true
NEXT_PUBLIC_AI_MODEL=hy3-preview
NEXT_PUBLIC_USE_CLOUDBASE=true
NEXT_PUBLIC_CLOUDBASE_ENV_ID=
```

说明：

- `NEXT_PUBLIC_USE_MOCK=true` 时使用内置 Mock 数据，不调用真实模型。
- `.env.local` 已被 `.gitignore` 排除，不要提交真实 API Key。
- 当 `NEXT_PUBLIC_USE_MOCK=false` 且 API Key 配置完整时，系统会尝试调用真实接口。
- AI 调用失败、返回为空或解析失败时，会回退到 Mock 路径，保证演示不中断。

## 数据存储

当前提供了 CloudBase 和浏览器本地存储两套路径。环境未配置、登录失败、集合权限不足或网络异常时，会自动回退到 `localStorage`。

本地存储键：

- `growthQuest.profile`
- `growthQuest.latestPlan`
- `growthQuest.mentorFeedbacks`

CloudBase 集合：

- `user_profiles`
- `growth_plans`
- `mentor_feedbacks`

## 构建与部署

```bash
npm run build
```

项目配置了静态导出，构建产物会生成在 `out/`。部署到 CloudBase 静态托管的示例：

```bash
npm install -g @cloudbase/cli
tcb hosting deploy out -e <CloudBase 环境 ID>
```

## 目录结构

```text
app/          页面路由
components/   通用组件和 UI 基础组件
lib/          数据类型、Mock 数据、AI 生成逻辑、风险计算和存储封装
```

## 安全说明

- 代码里不包含真实 API Key。
- Mock 模式默认开启，适合答辩、演示和离线部署。
- 数据库不可用时会回退到浏览器本地存储。
- AI 相关输出主要用于辅助方案生成，关键业务判断仍需要人工复核。
