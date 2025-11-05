# AI Life Coach - 智能生活教练

基于Google Gemini API的智能生活指导平台，提供职业发展、情感支持、目标设定、习惯养成等专业建议。

## 🎯 功能特点

- **5个AI场景**：通用教练、职业发展、情感支持、目标设定、习惯养成
- **流式对话**：像ChatGPT一样的实时逐字显示
- **本地存储**：对话历史自动保存到浏览器本地
- **场景切换**：轻松切换不同的AI教练模式
- **响应式设计**：支持桌面和移动端

## 🚀 快速开始

### 1. 获取Gemini API密钥

1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 登录Google账号
3. 点击"Create API Key"
4. 复制生成的API密钥

### 2. 配置环境变量

复制环境变量模板：
```bash
cp .env.local.example .env.local
```

编辑 `.env.local` 文件，替换为你的实际API密钥：
```bash
GEMINI_API_KEY=你的_gemini_api_密钥
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. 安装依赖并运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 🏗️ 技术架构

- **框架**: Next.js 14 (App Router)
- **样式**: Tailwind CSS
- **AI**: Google Gemini API
- **存储**: localStorage (浏览器本地存储)
- **类型**: TypeScript

## 📁 项目结构

```
ai-life-coach/
├── app/                    # Next.js App Router
│   ├── api/               # API路由
│   │   └── chat/          # AI对话API
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 主页
├── components/            # React组件
│   ├── ChatInterface.tsx  # 主对话界面
│   ├── MessageList.tsx    # 消息列表
│   ├── MessageInput.tsx   # 输入框
│   ├── MessageItem.tsx    # 单条消息
│   └── ScenarioSelector.tsx # 场景选择器
├── lib/                   # 工具库
│   ├── prompts.ts         # AI Prompt模板
│   ├── storage.ts         # 本地存储管理
│   └── utils.ts           # 工具函数
├── types/                 # TypeScript类型定义
│   └── index.ts
└── package.json
```

## 🤖 AI场景说明

### 🎯 通用教练
全能型生活指导，适合各种日常问题咨询。

### 💼 职业发展
专注职业规划、工作挑战、技能提升等职场相关话题。

### 💚 情感支持
提供情绪疏导、压力管理、人际关系等心理健康支持。

### 🎪 目标设定
帮助制定SMART目标、行动计划、克服拖延等。

### ⚡ 习惯养成
指导建立积极习惯、改变不良行为、持续改进等。

## 🔒 隐私说明

- 所有对话数据仅存储在您的浏览器本地
- 不会上传到任何服务器（除了必要的AI API调用）
- 清除浏览器数据会删除所有对话历史

## 📝 使用提示

1. **切换场景**：点击场景按钮会开始新的对话会话
2. **快捷键**：Enter发送消息，Shift+Enter换行
3. **流式回复**：AI回复会实时显示，如ChatGPT
4. **自动保存**：对话历史会自动保存到本地
5. **会话ID**：每个对话都有唯一ID，方便追踪

## ⚠️ 注意事项

- 需要有效的Gemini API密钥才能使用
- API调用可能产生费用，请查看Google AI定价
- 本项目仅为演示用途，不应用于专业心理咨询
- 遇到严重心理问题，请寻求专业医疗帮助

---

**开发者**: AI Life Coach Team
**版本**: 1.0.0
**构建时间**: 2025-11-04