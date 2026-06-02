# Growth Quest

腾讯 AI-HR Demo 课题项目：面向游戏行业新人的 90 天成长路径设计工具。

Growth Quest 将新人画像、30-60-90 天成长路径、成长地图、导师反馈、成长档案和 HR 组织看板串成一个可演示闭环。项目默认支持离线 Demo 数据，也保留 TokenHub AI 生成与 CloudBase 数据持久化能力。

## 在线体验

- 部署地址：[https://tencent-ai-hr-project-d0f38a5b27-1438457315.tcloudbaseapp.com/](https://tencent-ai-hr-project-d0f38a5b27-1438457315.tcloudbaseapp.com/)
- 推荐评审路径：首页点击 `进入 3 分钟评审模式`，系统会自动写入完整 Demo 数据并跳转到成长路径页。

> 当前使用 CloudBase 测试域名，首次访问可能出现腾讯云风险提示页，需要点击“确定访问”。

## 核心功能

- 新人画像：填写岗位方向、当前阶段、AI 基础、当前困惑、目标能力和 90 天目标。
- 成长路径：生成 30-60-90 天阶段计划，包含目标、任务、AI 工具链、交付物、导师检查点和评价标准。
- 3 分钟评审模式：一键注入完整 Demo 数据，评委无需登录、无需等待 AI，即可体验主流程。
- 成长地图：维护个人任务进度、阶段状态和可交付物。
- 成长档案：沉淀新人画像、成长路径、导师反馈、风险变化和阶段轨迹。
- 导师看板：查看新人进度、风险、建议提问和可复制反馈模板。
- HR 看板：查看组织级新人总数、平均完成率、高风险人数、岗位分布和培训建议。
- 方案说明：展示问题诊断、方案设计、AI 工具选型、关键配置、迭代记录和效果评估。

## AI 与兜底策略

AI 生成入口集中在 `lib/api-client.ts`：

- `generateGrowthPath(profile)` 根据新人画像生成成长路径。
- 默认可使用 Mock 数据，保证无网络、无 API Key、无云数据库时仍能演示。
- 配置 `NEXT_PUBLIC_USE_MOCK=false` 且提供 TokenHub API Key 后，系统会尝试调用真实 AI。
- AI 请求设置 60 秒超时。
- 支持解析直接 JSON、Markdown 代码块包裹 JSON、前后带解释文字的 JSON。
- AI 请求失败、超时、返回空内容或 JSON 不合法时，会回退岗位差异化 Mock 路径，不会白屏。

成长路径页现在是缓存优先：

- 返回 `/growth-path` 时会优先读取已有 `growthPath`。
- 已有路径属于当前新人时直接展示，不会重新调用 AI。
- 只有首次没有路径，或用户主动点击 `重新生成`，才会再次生成。
- 因此离开成长路径再回来不会重复创建新人，也不会浪费 AI 算力。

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

本次部署验证：

- `npm run build` 通过。
- CloudBase hosting 在线。
- `51` 个文件上传成功，失败 `0` 个。
- 线上已验证首页、3 分钟评审模式、成长路径、成长地图、成长档案、导师看板、HR 看板和方案说明。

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
