---
name: content-to-image
description: "Turn text content into beautiful images — blog covers, Xiaohongshu (小红书) graphic posts, carousels, info cards. 6 styles × 6 templates × multi-format output (PNG/JPEG/WebP/AVIF). Use when user asks to: generate image, 生成封面图, 做小红书图文/轮播图, 内容转图片, create blog cover, make carousel."
allowed-tools: Bash(node *), Bash(npm *), Read, Write
---

# Content to Image

将文字内容转化为精美图片 — 博客封面、小红书图文、轮播图、信息卡片。

## 核心工作流程

收到图片生成请求后，按以下流程执行：

### 第 1 步：判断用户是否提供了文案

#### 情况 A：用户提供了文案（文章、笔记、大段文字）

1. **优化文案** — 将用户的原始文案重新组织，使其适合图片展示：
   - 提炼核心观点，精简冗余表述
   - 拆分为「吸引眼球的标题」+「分段要点」+「总结/行动号召」
   - 保留用户原意，用更精炼的语言重述
   - 如果是长文章，按图片数量拆分内容段落
2. **构建 SVG** — 用优化后的文案手写完整 SVG：
   - 读取 `docs/styles.md` 获取风格配色、字体、SVG defs
   - 将所有优化后的文字内容排版进 SVG（标题、正文、要点、总结都要有）
   - 添加彩色背景、卡片分区、图标、装饰元素，让画面丰富
3. **转换输出** — `node convert.js xxx.svg --format png`

#### 情况 B：用户没有文案（只表达了意图）

1. **理解意图** — 明确用户想要什么主题、什么场景的图片
2. **构建内容** — 根据意图自行创作图片内容（标题、要点、说明文字等）
3. **构建 SVG** — 同样手写完整 SVG，流程同上
4. **转换输出** — `node convert.js xxx.svg --format png`

### 第 2 步：选择风格

| 风格 | 说明 | 适用场景 |
|------|------|---------|
| `sketch` | 手绘素描，暖白纸质 | 教程、博客、笔记 |
| `flat` | 扁平现代，纯色圆角 | SaaS、文档、通用 |
| `gradient` | 渐变玻璃，毛玻璃卡片 | 营销、产品发布 |
| `dark` | 暗色极客，霓虹辉光 | 开发工具、CLI |
| `minimal` | 极简留白，单色强调 | 设计、品牌 |
| `blueprint` | 蓝图技术，网格标注 | 架构图、技术方案 |

- 用户指定 → 直接使用
- 用户没指定 → 根据内容推荐并告知
- 模糊描述映射：科技/极客→dark，简洁/高级→minimal，炫彩/营销→gradient，手绘/教程→sketch，专业→flat，架构→blueprint
- 完整配色/字体/SVG defs 规范见 `docs/styles.md`
- 风格预览见 `styles/` 目录

### 第 3 步：构建 SVG 并输出

**SVG 构建规范**：
- 小红书用 `viewBox="0 0 1080 1440"`，博客封面用 `viewBox="0 0 1200 630"`
- 标题字号 >= 28px，正文 >= 14px，确保文字可读
- 用丰富的色彩、卡片分区、图标装饰，不要只有纯文字
- 内容要充实 — 不能只放一个标题和副标题就完了
- 参考 `docs/styles.md` 中对应风格的 defs、配色、字体

**输出命令**：
```bash
# 基本转换
node convert.js my-image.svg --format png

# 带水印
node convert.js my-image.svg --watermark "品牌名" --format png

# 带品牌条
node convert.js my-image.svg --watermark-bar "关注我" --format png

# 多格式
node convert.js my-image.svg --all-formats
```

## 模板渲染（可选辅助工具）

当用户**明确要求**使用清单、对比、步骤等结构化模板时，可以用 `render.js` 快速生成：

| 模板 | 默认尺寸 | 数据 | 适用场景 |
|------|---------|------|---------|
| `cover` | 1200×630 | title, subtitle, tags, elements | 博客封面 |
| `checklist` | 1080×1440 | title, items[{text,icon}], footer | 清单图 |
| `comparison` | 1080×1440 | title, left{label,items}, right{...}, verdict | 对比图 |
| `steps` | 1080×1440 | title, steps[{number,title,desc}] | 步骤图 |
| `quote` | 1080×1440 | text, attribution, decorations | 金句卡 |
| `knowledge` | 1080×1440 | title, points[{label,text}], tags | 知识卡片 |

```bash
# 单图
node render.js --template <模板> --style <风格> --data '<JSON>' --format png

# 轮播图
node render.js --carousel <carousel.json> --format png --output-dir ./slides/

# 查看可用模板/风格
node render.js --list-templates
node render.js --list-styles
```

**注意**：不要默认使用模板。只在用户主动说"做个清单图"、"用模板"等明确要求时才使用模板。一般情况下直接手写 SVG + convert.js 即可。

## 轮播图（多张成套）

当需要生成多张成套图片时（如小红书轮播图）：

1. 规划每张图的内容分配
2. 逐张手写 SVG，保持同一风格
3. 逐张用 `convert.js` 转换
4. 命名为 `01.svg`、`02.svg`...

或使用模板轮播（用户明确要求时）：
```json
{
  "style": "dark",
  "watermark": "品牌名",
  "slides": [
    { "type": "cover", "data": { "title": "..." } },
    { "type": "steps", "data": { "title": "...", "steps": [...] } },
    { "type": "quote", "data": { "text": "关注我", "attribution": "@账号" } }
  ]
}
```

## 小红书尺寸指南

| 类型 | 比例 | 尺寸 |
|------|------|------|
| 竖版图文 | 3:4 | 1080×1440 |
| 方形图文 | 1:1 | 1080×1080 |
| 横版 | 4:3 | 1080×810 |
| 博客 OG | ~1.91:1 | 1200×630 |

## SVG 设计要点

1. **内容为王** — 图片必须承载实质内容，不能空洞
2. **色彩丰富** — 使用风格配色方案，搭配背景、卡片、装饰元素
3. **排版清晰** — 标题突出、要点分明、留白适当
4. **滤镜节制** — pencil scale 1-2，neon stdDeviation 2-3
5. **图标点缀** — 用 SVG 基本形状组合简笔画图标
6. **风格统一** — 系列图片/轮播图保持同一风格

## CLI 速查

```bash
# SVG → 图片（主要工具）
node convert.js <input.svg> [--format png|jpeg|webp|avif] [--watermark "文字"]
node convert.js --dir <folder> [--format png]

# 模板渲染（可选，用户明确要求时使用）
node render.js --template <模板> --style <风格> --data '<JSON>' [--format png]
node render.js --carousel <file.json> --format png --output-dir ./slides/
```

## 目录结构

```
content-to-image/
├── SKILL.md              ← 你在这里
├── docs/
│   ├── styles.md         # 6 种风格完整规范（配色/字体/SVG defs）
│   └── templates.md      # 模板数据 schema
├── convert.js            # SVG→图片转换 CLI（主要工具）
├── render.js             # 模板渲染 CLI（可选辅助）
├── lib/                  # 内部模块
├── styles/               # 6 个风格预览 SVG
├── examples/             # 示例 JSON
└── package.json
```

## 前置依赖

- Node.js 22+
- sharp (`npm install sharp`) — SVG→光栅转换需要
