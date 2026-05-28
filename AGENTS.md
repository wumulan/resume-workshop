# AGENTS.md

## 项目概览

简历工坊 - AI 驱动的简历生成与优化工具。用户通过表单输入基本信息、教育经历、工作经历、项目经历和技能特长，AI 自动提取亮点并优化内容，支持5套模板切换、模块拖拽排序、模块显示/隐藏、头像上传、localStorage 数据持久化、实时预览和一键导出 PDF。

## 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **AI**: coze-coding-dev-sdk (LLM 流式调用)
- **PDF**: html2canvas-pro + jspdf

## 目录结构

```
├── src/
│   ├── app/
│   │   ├── api/optimize/route.ts   # AI 简历优化 API (SSE 流式)
│   │   ├── globals.css             # 全局样式
│   │   ├── layout.tsx              # 根布局
│   │   └── page.tsx                # 主页面 (客户端组件)
│   ├── components/
│   │   ├── resume/
│   │   │   ├── BasicInfoForm.tsx    # 基本信息表单
│   │   │   ├── EducationForm.tsx    # 教育经历表单
│   │   │   ├── WorkExperienceForm.tsx # 工作经历表单
│   │   │   ├── ProjectForm.tsx      # 项目经历表单
│   │   │   ├── SkillsForm.tsx       # 技能特长表单
│   │   │   ├── ResumePreview.tsx    # 简历实时预览（3套模板）
│   │   │   └── ModuleSorter.tsx     # 模块拖拽排序组件
│   │   └── ui/                      # shadcn/ui 组件库
│   ├── types/
│   │   └── resume.ts               # 简历数据类型定义
│   ├── hooks/
│   └── lib/
│       └── utils.ts                 # 通用工具函数
```

## 核心数据流

1. **状态管理**: `page.tsx` 使用 `useState<ResumeData>` 管理所有简历数据
2. **表单 → 状态**: 各表单组件通过 `onChange` 回调更新父组件状态
3. **状态 → 预览**: `ResumePreview` 组件接收 `ResumeData` 实时渲染
4. **AI 优化**: 通过 `/api/optimize` SSE 接口流式返回优化后的 JSON 数据，合并回状态
5. **PDF 导出**: 通过 `html2canvas-pro` 捕获预览区域，`jspdf` 生成 PDF

## API 接口

### POST /api/optimize

AI 简历优化接口，SSE 流式响应。

**请求体**:
```json
{
  "section": "basicInfo|education|workExperience|projects|skills",
  "data": { /* ResumeData */ }
}
```

**响应**: SSE 事件流，最终发送 `{"type":"optimized","data":{...}}` 和 `[DONE]`

## 开发规范

### 编码规范
- TypeScript strict 模式，禁止隐式 any
- 客户端组件使用 `"use client"` 指令
- 表单组件均为受控组件，数据由父组件管理
- LLM SDK 仅在后端 (API Route) 使用，严禁前端直接调用

### 样式规范
- 主色: `#2A6F6F` (深青), 强调色: `#D4940A` (琥珀)
- 背景: `#FAFAF8` (暖白), 边框: `#E8E6E1` (暖灰)
- 简历预览保持 A4 比例 (`aspect-[210/297]`)
- 参见 DESIGN.md 获取完整设计规范

## 常用命令

- `pnpm ts-check` - TypeScript 类型检查
- `pnpm lint:build` - ESLint 静态检查
- `pnpm build` - 生产构建
- `pnpm dev` - 启动开发环境

## 注意事项

- `coze-coding-dev-sdk` 必须在后端使用，前端不可直接导入
- PDF 导出依赖 `html2canvas-pro`（非 `html2canvas`），支持更多 CSS 特性
- AI 优化使用 `doubao-seed-2-0-lite-260215` 模型，平衡效果与成本
- 简历预览区域必须有 `.resume-paper` 类名，PDF 导出依赖此选择器
