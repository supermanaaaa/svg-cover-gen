---
name: content-to-image
description: "Turn text content into beautiful images — blog covers, Xiaohongshu (小红书) graphic posts, carousels, info cards. 6 styles × 6 templates × multi-format output (PNG/JPEG/WebP/AVIF). Use when user asks to: generate image, 生成封面图, 做小红书图文/轮播图, 内容转图片, create blog cover, make carousel."
allowed-tools: Bash(node *), Bash(npm *), Read, Write
---

# Content to Image

将文字内容转化为精美图片 — 博客封面、小红书图文、轮播图、信息卡片。

## 快速开始

```bash
# 从数据生成图片（最常用）
node render.js --template checklist --style dark --data '{"title":"标题","items":[{"text":"项目1"}]}' --format png

# 轮播图
node render.js --carousel examples/xhs-carousel.json --format png --output-dir ./slides/

# SVG 转图片（向后兼容）
node convert.js cover.svg --format png
```

## 可用模板

| 模板 | 默认尺寸 | 数据 | 适用场景 |
|------|---------|------|---------|
| `cover` | 1200×630 | title, subtitle, tags, elements | 博客封面 |
| `checklist` | 1080×1440 | title, items[{text,icon}], footer | 清单图 |
| `comparison` | 1080×1440 | title, left{label,items}, right{...}, verdict | 对比图 |
| `steps` | 1080×1440 | title, steps[{number,title,desc}] | 步骤图 |
| `quote` | 1080×1440 | text, attribution, decorations | 金句卡 |
| `knowledge` | 1080×1440 | title, points[{label,text}], tags | 知识卡片 |

## 可用风格

| 风格 | 说明 | 适用 |
|------|------|------|
| `sketch` | 手绘素描 | 教程、博客、笔记 |
| `flat` | 扁平现代 | SaaS、文档 |
| `gradient` | 渐变玻璃 | 营销、发布 |
| `dark` | 暗色极客 | 开发工具、CLI |
| `minimal` | 极简留白 | 设计、品牌 |
| `blueprint` | 蓝图技术 | 架构、方案 |

风格预览见 `styles/` 目录，完整规范见 `docs/styles.md`。

## 交互流程

当用户请求生成图片时：

### 1. 判断需求类型

- **单张图片**（封面/卡片）→ 选模板 + 风格 + 数据 → `render.js`
- **轮播图**（多张成套）→ 组织 carousel JSON → `render.js --carousel`
- **已有 SVG 转格式** → `convert.js`

### 2. 风格选择

- 用户指定 → 直接使用
- 用户没指定 → 根据内容推荐，告知用户
- 模糊描述映射：科技/极客→dark，简洁/高级→minimal，炫彩/营销→gradient，手绘/教程→sketch，专业→flat，架构→blueprint

### 3. 内容获取

- 提供了文章路径 → 读取文章提取关键元素
- 只给了标题 → 基于标题生成，可询问是否读取全文
- 给了详细描述 → 直接按描述组织数据

### 4. 输出

- 默认 SVG + PNG
- 小红书场景用 1080×1440 竖版模板
- 博客场景用 1200×630 cover 模板

## CLI 速查

### render.js — 模板渲染

```bash
# 单图
node render.js --template <模板> --style <风格> --data '<JSON>' [--format png] [--output-dir ./out]
node render.js --template <模板> --style <风格> --data-file <path.json> [--output cover.png]

# 多格式
node render.js --template <模板> --style <风格> --data '<JSON>' --all-formats

# 轮播图
node render.js --carousel <carousel.json> --format png --output-dir ./slides/

# 带水印
node render.js --template quote --style dark --data '...' --watermark "品牌名"
node render.js --template quote --style dark --data '...' --watermark-bar "关注我"

# 查看可用模板/风格
node render.js --list-templates
node render.js --list-styles
```

### convert.js — SVG 转图片

```bash
# 单文件
node convert.js <input.svg> [output]
node convert.js cover.svg --format jpeg
node convert.js cover.svg --all-formats
node convert.js cover.svg --watermark "OpenClaw"

# 批量
node convert.js --dir <folder> [--format webp]

# 尺寸控制
node convert.js cover.svg --width 800       # 高度自动按比例
node convert.js cover.svg --density 200     # 提高清晰度
```

## 小红书尺寸指南

| 类型 | 比例 | 尺寸 |
|------|------|------|
| 竖版图文 | 3:4 | 1080×1440 |
| 方形图文 | 1:1 | 1080×1080 |
| 横版 | 4:3 | 1080×810 |
| 博客 OG | ~1.91:1 | 1200×630 |

## 轮播图 JSON 格式

```json
{
  "style": "dark",
  "watermark": "品牌名",
  "slides": [
    { "type": "cover", "data": { "title": "..." } },
    { "type": "steps", "data": { "title": "...", "steps": [...] } },
    { "type": "checklist", "data": { "title": "...", "items": [...] } },
    { "type": "quote", "data": { "text": "关注我", "attribution": "@账号" } }
  ]
}
```

详细模板数据结构见 `docs/templates.md`。

## 设计要点

1. **内容强关联** — 视觉元素必须来自实际内容
2. **信息流清晰** — 流程类用箭头/连线体现方向
3. **滤镜节制** — pencil scale 1-2，neon stdDeviation 2-3
4. **文字可读** — 标题 >= 28px，正文 >= 14px
5. **图标简笔画** — 用 SVG 基本形状组合
6. **风格统一** — 系列文章/轮播图保持同一风格

## 目录结构

```
content-to-image/
├── SKILL.md              ← 你在这里
├── docs/
│   ├── styles.md         # 6 种风格完整规范
│   └── templates.md      # 模板系统 + 数据 schema
├── convert.js            # SVG→图片 CLI
├── render.js             # 模板渲染 CLI
├── lib/
│   ├── converter.js      # 核心转换逻辑
│   ├── styles.js         # 6 种风格配置
│   ├── text-layout.js    # 中文自动排版
│   ├── watermark.js      # 水印/品牌条
│   ├── carousel.js       # 轮播图编排
│   └── templates/        # 6 个模板模块
│       ├── index.js      # 注册表
│       ├── cover.js
│       ├── checklist.js
│       ├── comparison.js
│       ├── steps.js
│       ├── quote.js
│       └── knowledge.js
├── styles/               # 6 个风格预览 SVG
├── examples/             # 示例 JSON
│   ├── blog-cover.json
│   ├── xhs-checklist.json
│   └── xhs-carousel.json
└── package.json
```

## 前置依赖

- Node.js 22+
- sharp (`npm install sharp`) — 仅 SVG→光栅转换需要
