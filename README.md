# 两支画笔（TwoBrushes）

> 用 AI 将你的爱情故事，变成一本永久珍藏的故事绘本。

## 项目简介

TwoBrushes 是一个开源的 AI 爱情故事绘本生成器。你只需要描述你们的爱情故事，AI 会帮你：

- **润色故事**：将你的文字润色为富有文学性的叙事文本
- **拆分章节**：自动将故事拆分为 6-12 个精彩章节
- **生成插图**：为每个章节生成风格统一的精美插图
- **制作绘本**：排版成完整的故事绘本，支持在线预览
- **导出保存**：导出为 PDF 或图片包，永久珍藏

## 技术栈

- **前端**：Next.js 14+ (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **状态管理**：Zustand + TanStack Query
- **数据库**：PostgreSQL + Prisma ORM
- **AI 文本**：Claude API（可切换 OpenAI）
- **AI 图像**：DALL-E 3 API（可切换 Stable Diffusion）
- **文件存储**：S3 兼容存储（Cloudflare R2 / MinIO / AWS S3）
- **部署**：Vercel / Docker Compose 自托管

## 快速开始

### 前置要求

- Node.js 18+
- PostgreSQL 数据库
- Anthropic API Key（文本生成）
- OpenAI API Key（图像生成）

### 本地开发

```bash
# 1. 克隆项目
git clone https://github.com/your-username/two-brushes.git
cd two-brushes

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env.local
# 编辑 .env.local，填入你的 API Key 和数据库连接

# 4. 初始化数据库
npx prisma migrate dev

# 5. 启动开发服务器
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 开始使用。

### Docker 一键部署

```bash
# 复制并配置环境变量
cp .env.example .env.local
# 编辑 .env.local，至少填入 ANTHROPIC_API_KEY 和 OPENAI_API_KEY

# 启动所有服务（应用 + PostgreSQL + Redis + MinIO）
docker compose up -d

# 初始化数据库
docker compose exec app npx prisma migrate deploy
```

## 环境变量说明

参考 `.env.example` 文件，主要配置项：

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `DATABASE_URL` | PostgreSQL 连接字符串 | ✅ |
| `ANTHROPIC_API_KEY` | Claude API 密钥（文本生成） | ✅ |
| `OPENAI_API_KEY` | OpenAI API 密钥（图像生成） | ✅ |
| `TEXT_AI_PROVIDER` | 文本 AI 提供商，默认 `claude` | ❌ |
| `IMAGE_AI_PROVIDER` | 图像 AI 提供商，默认 `dalle` | ❌ |
| `STORAGE_PROVIDER` | 文件存储，默认 `local` | ❌ |

## 添加新的 AI 提供商

TwoBrushes 采用可插拔的 AI 适配器设计，添加新提供商只需：

1. 在 `src/services/ai/providers/` 下创建新文件，实现 `TextAIProvider` 或 `ImageAIProvider` 接口
2. 在对应的工厂函数（`text-provider.ts` / `image-provider.ts`）中注册新提供商
3. 在 `.env.example` 中添加新的环境变量说明

详见 [AI 提供商接入指南](docs/ai-providers.md)。

## 项目结构

```
src/
├── app/                    # Next.js App Router 页面 + API
├── components/             # React 组件
│   ├── ui/                 # shadcn/ui 基础组件
│   ├── story/              # 故事输入相关
│   ├── editor/             # 编辑器相关
│   ├── book/               # 绘本预览相关
│   └── layout/             # 布局组件
├── services/ai/            # AI 适配器（可插拔）
├── stores/                 # Zustand 状态管理
├── hooks/                  # 自定义 React Hooks
├── lib/                    # 工具函数
└── types/                  # TypeScript 类型定义
```

## 开发路线图

- [x] Phase 0：项目脚手架
- [ ] Phase 1：MVP（故事输入 → AI 润色 → 章节拆分 → 插图生成 → 绘本预览 → PDF 导出）
- [ ] Phase 2：用户账户、编辑器、多 AI 提供商、Docker 部署
- [ ] Phase 3：公开画廊、分享功能、协作编辑

## 贡献指南

欢迎提交 Issue 和 Pull Request！详见 [CONTRIBUTING.md](docs/CONTRIBUTING.md)。

## 开源协议

MIT License
