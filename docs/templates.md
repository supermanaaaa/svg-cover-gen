# 模板系统文档

## 架构

每个模板是一个 JS 模块 (`lib/templates/<name>.js`)，导出：

- `render(data, style, options)` → SVG 字符串
- `defaultWidth` / `defaultHeight` — 默认画布尺寸

所有模板通过 `lib/templates/index.js` 注册表统一管理。

## 可用模板

| 模板 | 默认尺寸 | 适用场景 |
|------|---------|---------|
| `cover` | 1200×630 | 博客封面、Open Graph |
| `checklist` | 1080×1440 | 清单图、小红书图文 |
| `comparison` | 1080×1440 | 对比图、方案 PK |
| `steps` | 1080×1440 | 步骤图、教程流程 |
| `quote` | 1080×1440 | 金句卡、语录 |
| `knowledge` | 1080×1440 | 知识卡片、要点总结 |

## 数据结构 (Data Schema)

### cover

```json
{
  "title": "文章标题",
  "subtitle": "副标题（可选）",
  "tags": ["标签1", "标签2"],
  "elements": [
    { "icon": "🤖", "label": "元素说明" }
  ]
}
```

### checklist

```json
{
  "title": "清单标题",
  "items": [
    { "text": "清单项文字", "icon": "✓", "checked": true },
    { "text": "未勾选项", "checked": false }
  ],
  "footer": "底部文字（可选）"
}
```

`icon` 默认为 ✓；`checked` 默认 true。

### comparison

```json
{
  "title": "对比标题",
  "left": {
    "label": "方案A",
    "items": ["优点1", "优点2"]
  },
  "right": {
    "label": "方案B",
    "items": ["优点1", "优点2"]
  },
  "verdict": "结论（可选）"
}
```

### steps

```json
{
  "title": "步骤标题",
  "steps": [
    { "number": 1, "title": "第一步", "desc": "描述（可选）" },
    { "title": "第二步" }
  ]
}
```

`number` 可省略，自动从 1 递增。

### quote

```json
{
  "text": "金句内容",
  "attribution": "来源（可选）",
  "decorations": true
}
```

`decorations` 默认 true，显示引号装饰符。

### knowledge

```json
{
  "title": "卡片标题",
  "points": [
    { "label": "分类标签", "text": "知识点内容" }
  ],
  "tags": ["底部标签1", "底部标签2"]
}
```

## 小红书尺寸指南

| 类型 | 比例 | 推荐尺寸 |
|------|------|---------|
| 竖版图文 | 3:4 | 1080×1440 |
| 方形图文 | 1:1 | 1080×1080 |
| 横版封面 | 4:3 | 1080×810 |

默认模板（除 cover 外）均为 1080×1440 竖版，最适合小红书。可通过 `--width` / `--height` 调整。

## 轮播图结构

轮播图是多个 slide 的有序集合，通过 JSON 文件定义：

```json
{
  "style": "dark",
  "watermark": "品牌名",
  "watermarkBar": "关注我获取更多",
  "slides": [
    { "type": "cover", "data": { ... } },
    { "type": "checklist", "data": { ... } },
    { "type": "steps", "data": { ... } },
    { "type": "quote", "data": { ... } }
  ]
}
```

- 所有 slide 统一使用顶层 `style`
- `watermark` / `watermarkBar` 自动应用到每张 slide
- 每个 slide 的 SVG 使用 `idPrefix: 's0-'`、`s1-'` 等避免 ID 冲突
- 输出文件命名：`01-cover.png`、`02-checklist.png`...

## 如何新增模板

1. 创建 `lib/templates/<name>.js`
2. 导出 `render(data, style, options)` 函数和 `defaultWidth`/`defaultHeight`
3. 在 `lib/templates/index.js` 中 require 并注册
4. （可选）添加示例 JSON 到 `examples/`

模板函数签名：

```js
function render(data, style, options = {}) {
  // style: 完整风格对象 (from lib/styles.js)
  // options: { width, height, idPrefix }
  // idPrefix: 用于 SVG id 前缀，解决轮播图冲突
  return svgString;
}
```

关键约束：
- 生成的 SVG 必须有 `viewBox` 属性
- 必须以 `</svg>` 结尾（水印注入依赖此格式）
- 使用 `style.defs(idPrefix)` 生成 defs
- 使用 `style.backgroundSvg(w, h, idPrefix)` 生成背景
- 文本用 `escapeXml()` 转义
