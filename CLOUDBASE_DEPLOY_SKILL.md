# Growth Quest - CloudBase 部署 Skill

## 项目概述
Growth Quest 是腾讯 AI-HR Demo 项目，基于 Next.js 14 的游戏行业新人 90 天成长路径设计工具。
- **框架**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **数据库**: CloudBase NoSQL（匿名登录）
- **部署方式**: 静态导出 → CloudBase 静态托管
- **构建产物**: `out/` 目录

## 环境信息
- CloudBase 环境 ID: `tencent-ai-hr-project-d0f38a5b27`
- 静态托管域名: `tencent-ai-hr-project-d0f38a5b27-1438457315.tcloudbaseapp.com`
- 项目路径: `c:/Users/zhouz/OneDrive/Desktop/zhouziyang_Projects/Tencent_AI-HR_project`
- 环境变量文件: `.env.local`（需要确保存在）

## 环境变量 (.env.local)
```
NEXT_PUBLIC_MAAS_API_KEY=<keep-in-.env.local-only>
NEXT_PUBLIC_USE_MOCK=false
NEXT_PUBLIC_AI_MODEL=hy3-preview
NEXT_PUBLIC_USE_CLOUDBASE=true
NEXT_PUBLIC_CLOUDBASE_ENV_ID=tencent-ai-hr-project-d0f38a5b27
```

## 部署流程（给 Codex/AI Agent 使用）

### 步骤 1: 构建项目
```bash
cd "c:/Users/zhouz/OneDrive/Desktop/zhouziyang_Projects/Tencent_AI-HR_project"
npx next build
```
构建成功标志：显示 `✓ Compiled successfully` 和 `✓ Generating static pages (11/11)`

### 步骤 2: 部署到 CloudBase
```bash
cd "c:/Users/zhouz/OneDrive/Desktop/zhouziyang_Projects/Tencent_AI-HR_project"
npx tcb hosting deploy out -e tencent-ai-hr-project-d0f38a5b27
```
成功标志：`✔ Successfully uploaded 51 file(s)` 和 `✖ Failed to upload 0 file(s)`

### 步骤 3: 访问网站
```
https://tencent-ai-hr-project-d0f38a5b27-1438457315.tcloudbaseapp.com/?v=YYYYMMDDhh
```
> 建议加 `?v=时间戳` 参数避免 CDN 缓存

---

## CloudBase 数据库集合
| 集合名 | 用途 | 安全规则 |
|--------|------|----------|
| `user_profiles` | 新人画像 | `{"read": true, "write": true}` |
| `growth_plans` | 成长路径计划 | `{"read": true, "write": true}` |
| `mentor_feedbacks` | 导师反馈 | `{"read": true, "write": true}` |

## 数据库初始化（如果集合不存在）
需要通过 CloudBase MCP 工具或控制台创建以上三个集合，安全规则设为 `{"read": true, "write": true}`。

## 认证配置
- **匿名登录**: 必须开启（`AnonymousLogin: true`）
- 如果部署后前端报 "云端失败"，检查匿名登录是否开启

---

## 快速部署命令（一行复制）
```
cd "c:/Users/zhouz/OneDrive/Desktop/zhouziyang_Projects/Tencent_AI-HR_project" && npx next build && npx tcb hosting deploy out -e tencent-ai-hr-project-d0f38a5b27
```

## 项目页面路由
| 路由 | 功能 |
|------|------|
| `/` | 首页 |
| `/profile` | 新人画像填写 |
| `/growth-path` | 成长路径展示（30-60-90天） |
| `/map` | 成长地图时间轴 |
| `/mentor` | 导师工作台（含删除功能） |
| `/hr` | HR工作台（含删除功能） |
| `/archive` | 成长档案 |
| `/solution` | 方案说明 |
