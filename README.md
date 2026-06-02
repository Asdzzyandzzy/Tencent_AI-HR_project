# 成长副本：AI Native组织新人30-60-90成长助手

腾讯 AI-HR Demo 课题项目。Growth Quest 面向 AI Native 组织新人培养场景，将新人画像、30-60-90 天成长路径、成长地图、导师反馈、成长档案和 HR 组织看板串成一个可演示闭环。项目默认支持离线 Mock 数据，也保留 TokenHub AI 生成与 CloudBase 数据持久化能力。

## 在线体验

- 部署地址：[https://tencent-ai-hr-project-d0f38a5b27-1438457315.tcloudbaseapp.com/](https://tencent-ai-hr-project-d0f38a5b27-1438457315.tcloudbaseapp.com/)
- 推荐评审路径：首页点击 `进入 3 分钟评审模式`，系统会自动写入完整 Demo 数据并跳转到成长路径页。

> 当前使用 CloudBase 测试域名，首次访问可能出现腾讯云风险提示页，需要点击“确定访问”。

## 一、问题诊断

随着企业逐步向 AI Native 组织转型，新人的培养目标正在发生变化。新人不仅需要熟悉业务流程，更需要快速掌握 AI 工具、建立人机协同思维，并能够在真实工作场景中与 AI 共同完成任务。

在思考新人培养场景时，我发现存在三个典型问题：第一，新人不知道应该先学什么、做到什么程度算合格；第二，导师带教更多依赖个人经验，培养标准不统一；第三，HR 缺少持续跟踪新人成长过程的工具，难以及时发现培养风险。

传统培训手册提供的是固定内容，无法根据岗位特点和个人情况进行动态调整，因此培养效率有限。

## 二、方案设计

针对以上问题，我设计了「成长副本 Growth Quest」。

产品将新人入职后的 90 天拆分为三个阶段：

- 30 天：新手村（认知建模期）
- 60 天：协作副本（人机协同期）
- 90 天：Boss 战（独立产出期）

用户填写岗位方向、AI 基础、当前困惑和成长目标后，系统自动生成个性化成长路径，包括阶段目标、学习任务、AI 工具训练、实战任务、交付物和导师检查点。

同时，系统提供新人、导师和 HR 三个视角。新人关注成长路径和能力提升，导师关注带教建议和风险提醒，HR 关注培养效果和整体风险分布，从而形成完整的培养闭环。

## 三、AI 工具选型

本项目采用“双 Agent 协作开发”模式。

其中，CodeBuddy 负责功能开发、页面实现和部署调试；Codex 负责代码审查、产品评估、逻辑验证和体验优化。两者通过“开发-审查-优化”的方式协同工作，相互监督、相互提问、相互改进，持续提升产品质量。

在内容生成方面，项目接入腾讯 TokenHub 与混元模型，根据用户画像生成成长路径、风险分析、导师建议和培养建议，使培养方案能够根据不同岗位和能力基础实现个性化适配。

## 四、关键配置与迭代

为了保证演示稳定性，系统同时支持 AI 生成模式与 Mock 模式，在接口异常时仍可完整展示核心流程。

项目初版仅能生成基础成长计划。后续迭代中，我逐步增加了成长档案、风险预警、能力评估、导师反馈以及 HR 管理视角，并不断优化 AI 生成逻辑，使不同岗位和不同能力水平的用户能够获得差异化成长方案。

关键技术配置包括：

- `NEXT_PUBLIC_USE_MOCK=true` 时使用内置 Demo 数据，不调用真实模型。
- `NEXT_PUBLIC_USE_MOCK=false` 且配置 TokenHub API Key 后，系统会尝试调用真实 AI。
- AI 请求超时时间调整为 60 秒，避免完整成长路径尚未生成就被提前判定失败。
- AI 返回失败、超时、空内容或 JSON 不合法时，自动回退岗位差异化 Mock 路径。
- 成长路径缓存优先，离开成长路径再回来不会重复调用 AI，减少算力浪费。
- CloudBase 不可用时自动回退浏览器本地存储，保证演示流程不断。

## 五、效果评估

最终形成的成长副本不仅能够帮助新人明确“下一步该做什么”，也能够帮助导师更高效地开展带教工作，并帮助 HR 持续观察培养效果和潜在风险。

相比传统培训手册，本方案更强调个性化成长路径、人机协同能力培养以及成长过程管理。我希望通过这个产品探索一种更适合 AI Native 组织的人才培养方式，让新人培养从一次性培训转变为持续成长陪伴。

## 核心功能

- 新人画像：填写岗位方向、当前阶段、AI 基础、当前困惑、目标能力和 90 天目标。
- 成长路径：生成 30-60-90 天阶段计划，包含目标、任务、AI 工具链、交付物、导师检查点和评价标准。
- 3 分钟评审模式：一键注入完整 Demo 数据，评委无需登录、无需等待 AI，即可体验主流程。
- 成长地图：维护个人任务进度、阶段状态和可交付物。
- 成长档案：沉淀新人画像、成长路径、导师反馈、风险变化和阶段轨迹。
- 导师看板：查看新人进度、风险、建议提问和可复制反馈模板。
- HR 看板：查看组织级新人总数、平均完成率、高风险人数、岗位分布和培训建议。
- 方案说明：展示问题诊断、方案设计、AI 工具选型、关键配置、迭代记录和效果评估。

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

访问：

```text
http://localhost:3000
```

Windows PowerShell 如果遇到执行策略限制，可以使用：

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

- `.env.local` 已被 `.gitignore` 排除，不要提交真实 API Key。
- `NEXT_PUBLIC_USE_MOCK=true` 时使用内置 Demo 数据，不调用真实模型。
- `NEXT_PUBLIC_USE_MOCK=false` 且 API Key 配置完整时，会尝试调用真实 AI。
- CloudBase 不可用时会自动回退浏览器本地存储。

## 数据存储

浏览器本地存储：

- `growthQuest.profile`
- `growthQuest.profilesList`
- `growthQuest.plansList`
- `growthQuest.growthMaps`
- `growthQuest.mentorFeedbacks`

CloudBase 集合：

- `user_profiles`
- `growth_plans`
- `growth_maps`
- `mentor_feedbacks`

## 构建与部署

项目使用静态导出：

```bash
npm run build
```

构建产物位于 `out/`。

部署到 CloudBase 静态托管：

```bash
npx tcb hosting deploy out -e tencent-ai-hr-project-d0f38a5b27
```

## 目录结构

```text
app/          页面路由
components/   通用组件和 UI 基础组件
lib/          类型、Mock 数据、AI 生成、风险计算、存储封装和评审 Demo 数据
```

## 提交安全说明

- 不提交真实 API Key。
- `CLOUDBASE_DEPLOY_SKILL.md` 中的 API Key 已使用占位符。
- Mock-first 保证评审和演示稳定。
- AI 输出用于辅助生成方案，关键业务判断仍应由导师、HR 或业务负责人复核。
