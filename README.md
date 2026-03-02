<p align="center">
  <img src="content-to-image-poster.png" alt="Content to Image" width="800"/>
</p>

<h1 align="center">Content to Image</h1>

<p align="center">
  数据驱动的图片生成工具 — 6 风格 × 6 模板，博客封面、小红书轮播图、知识卡片一键生成
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-3.0.0-blue" alt="version"/>
  <img src="https://img.shields.io/badge/node-%3E%3D22-brightgreen" alt="node"/>
  <img src="https://img.shields.io/badge/dependencies-sharp%20only-orange" alt="deps"/>
  <img src="https://img.shields.io/badge/license-MIT-green" alt="license"/>
</p>

---

## 功能特色

- **6 种视觉风格** — sketch 手绘 / flat 扁平 / gradient 渐变 / dark 暗色 / minimal 极简 / blueprint 蓝图
- **6 种内容模板** — cover 封面 / checklist 清单 / comparison 对比 / steps 步骤 / quote 金句 / knowledge 知识卡片
- **轮播图编排** — 多 slide 统一风格，自动处理 SVG ID 冲突
- **中文排版引擎** — CJK 自动换行、中英文间距、避头尾标点
- **水印系统** — 角落文字水印 + 底部品牌条，SVG 矢量注入
- **多格式输出** — PNG / JPEG / WebP / AVIF，一键全格式
- **零额外依赖** — 仅依赖 sharp，排版/模板/水印全部纯 JS

## 快速开始

```bash
# 安装
git clone https://github.com/supermanaaaa/content-to-image.git
cd content-to-image
npm install

# 从数据生成图片
node render.js --template checklist --style dark \
  --data '{"title":"5个必装工具","items":[{"text":"Node.js"},{"text":"sharp"}]}' \
  --format png

# 生成轮播图
node render.js --carousel examples/xhs-carousel.json \
  --format png --output-dir ./slides/

# SVG 转图片（向后兼容）
node convert.js cover.svg --format png
```

## 模板一览

| 模板 | 默认尺寸 | 数据字段 | 适用场景 |
|------|---------|---------|---------|
| `cover` | 1200×630 | title, subtitle, tags, elements | 博客封面、OG 图 |
| `checklist` | 1080×1440 | title, items[{text, icon}], footer | 清单图、小红书 |
| `comparison` | 1080×1440 | title, left{label, items}, right{...} | 方案对比 |
| `steps` | 1080×1440 | title, steps[{title, desc}] | 教程步骤 |
| `quote` | 1080×1440 | text, attribution | 金句海报 |
| `knowledge` | 1080×1440 | title, points[{label, text}], tags | 知识卡片 |

## 风格一览

| 风格 | 说明 | 适用场景 |
|------|------|---------|
| `sketch` | 手绘素描，暖白纸质 | 教程、博客、笔记 |
| `flat` | 扁平现代，纯色圆角 | SaaS、文档 |
| `gradient` | 渐变玻璃，毛玻璃卡片 | 营销、产品发布 |
| `dark` | 暗色极客，霓虹辉光 | 开发工具、CLI |
| `minimal` | 极简留白，单色强调 | 设计、品牌 |
| `blueprint` | 蓝图技术，网格标注 | 架构图、方案 |

## CLI 用法

### render.js — 模板渲染

```bash
# 单图
node render.js --template <模板> --style <风格> --data '<JSON>'
node render.js --template <模板> --style <风格> --data-file data.json

# 轮播图
node render.js --carousel carousel.json --format png --output-dir ./out/

# 带水印
node render.js --template quote --style dark --data '...' --watermark "品牌名"
node render.js --template quote --style dark --data '...' --watermark-bar "关注我"

# 多格式输出
node render.js --template cover --style sketch --data '...' --all-formats

# 查看可用选项
node render.js --list-templates
node render.js --list-styles
```

### convert.js — SVG 转图片

```bash
node convert.js input.svg                    # -> input.png
node convert.js input.svg --format webp      # -> input.webp
node convert.js input.svg --all-formats      # -> 4 种格式
node convert.js input.svg --watermark "©"    # 带水印
node convert.js --dir ./svgs/ --format png   # 批量转换
```

## 轮播图 JSON 格式

```json
{
  "style": "dark",
  "watermark": "品牌名",
  "slides": [
    { "type": "cover", "data": { "title": "标题", "subtitle": "副标题" } },
    { "type": "steps", "data": { "title": "教程", "steps": [{"title": "第一步"}] } },
    { "type": "checklist", "data": { "title": "清单", "items": [{"text": "项目"}] } },
    { "type": "quote", "data": { "text": "关注我", "attribution": "@账号" } }
  ]
}
```

输出：`01-cover.png`、`02-steps.png`、`03-checklist.png`、`04-quote.png`

## 项目结构

```
content-to-image/
├── SKILL.md              # Claude Code Skill 定义
├── README.md             # 你在这里
├── docs/
│   ├── styles.md         # 6 种风格完整规范
│   └── templates.md      # 模板数据 schema
├── convert.js            # SVG→图片 CLI
├── render.js             # 模板渲染 CLI
├── lib/
│   ├── converter.js      # 核心转换逻辑
│   ├── styles.js         # 6 种风格配置
│   ├── text-layout.js    # 中文自动排版
│   ├── watermark.js      # 水印/品牌条
│   ├── carousel.js       # 轮播图编排
│   └── templates/        # 6 个模板
├── styles/               # 风格预览 SVG
├── examples/             # 示例 JSON
└── package.json
```

## 作为 Claude Code Skill 使用

本项目同时是一个 [Claude Code](https://claude.ai/code) Skill，安装后 Claude 可以自动调用：

```
用户: 帮我生成一张小红书清单图，主题是 AI 工具推荐
Claude: [自动选择 checklist 模板 + 合适风格 → 生成图片]
```

也支持手写 SVG 后用 `convert.js` 转换，两种方式自由选择。

## License

MIT
