---
name: content-to-image
description: "Turn text content into beautiful SVG images — blog covers, Xiaohongshu (小红书) graphic posts, info cards, article thumbnails. Supports 6 visual styles (sketch, flat, gradient, dark, minimal, blueprint) and multi-format output (PNG/JPEG/WebP/AVIF). Use when user asks to: generate image from content, 生成封面图, 做一张小红书图文, 内容转图片, create blog cover, make article thumbnail, 图片生成."
allowed-tools: Bash(node *), Bash(npm *), Read, Write
---

# Content to Image

## 用途

将文字内容转化为精美的 SVG 图片——博客封面、小红书图文、信息卡片、文章缩略图，并输出为 PNG / JPEG / WebP / AVIF 格式。

## 前置依赖

- Node.js 22+
- sharp (`npm install sharp`)

## 风格体系

支持 6 种视觉风格，每种都有完整的 SVG 模板参考（见 `styles/` 目录）。

### 1. `sketch` — 手绘/素描

适用：教程、个人博客、学习笔记

**SVG `<defs>` 模板：**
```xml
<filter id="pencil">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="5" result="noise"/>
  <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="rough">
  <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" result="noise"/>
  <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
  <circle cx="10" cy="10" r="0.5" fill="#C8B898" opacity="0.4"/>
</pattern>
```

**配色：**
| 角色 | 色值 | 说明 |
|------|------|------|
| 背景 | `#FDF6E3` | 暖白纸质 |
| 主色 | 按文章主题选 | 如蓝 `#1976D2`、绿 `#43A047` |
| 文字 | `#263238` | 深灰 |
| 强调 | `#E3F2FD` 底 + `#1565C0` 字 | 标签/胶囊 |
| 框线 | `#5D4037` | 铅笔棕 |

**字体：**
```
font-family="'Comic Sans MS', 'Segoe UI', cursive, sans-serif"
```
代码块用 `'Consolas', 'Courier New', monospace`

**布局建议：**
- 背景加点阵 pattern 模拟纸张
- 边框用 `<path>` 画不规则矩形，应用 pencil 滤镜
- 连线用虚线 `stroke-dasharray="6,4"` 配合 pencil 滤镜
- 图标用 `<path>` / `<circle>` / `<rect>` 组合的简笔画
- 装饰元素（星星、纸屑）低透明度点缀

---

### 2. `flat` — 扁平现代

适用：SaaS 产品、技术文档、官方网站

**SVG `<defs>` 模板：**
```xml
<!-- 无需滤镜，纯形状和颜色 -->
```

**配色：**
| 角色 | 色值 | 说明 |
|------|------|------|
| 背景 | `#FFFFFF` 或 `#F5F5F5` | 纯白/浅灰 |
| 主色 | `#1976D2` | 蓝色系 |
| 辅色 | `#43A047` | 绿色系 |
| 文字 | `#263238` | 深灰 |
| 卡片底 | `#E3F2FD` / `#E8F5E9` | 浅色块 |

**字体：**
```
font-family="'Inter', 'Segoe UI', 'Noto Sans SC', sans-serif"
```

**布局建议：**
- 圆角卡片 `rx="12"` 排列
- 纯色填充，无阴影、无渐变
- 清晰的层次：大标题 → 描述文字 → 按钮
- 图标用几何形状，保持简洁

---

### 3. `gradient` — 渐变玻璃

适用：产品发布、营销页面、品牌展示

**SVG `<defs>` 模板：**
```xml
<linearGradient id="bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#667EEA"/>
  <stop offset="100%" stop-color="#764BA2"/>
</linearGradient>
<linearGradient id="card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="rgba(255,255,255,0.25)"/>
  <stop offset="100%" stop-color="rgba(255,255,255,0.08)"/>
</linearGradient>
<filter id="glass">
  <feGaussianBlur in="SourceGraphic" stdDeviation="4"/>
</filter>
<filter id="glow">
  <feGaussianBlur stdDeviation="3" result="blur"/>
  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
```

**配色：**
| 角色 | 色值 | 说明 |
|------|------|------|
| 背景渐变 | `#667EEA` → `#764BA2` | 蓝紫 |
| 卡片 | `rgba(255,255,255,0.15)` | 半透明白 |
| 描边 | `rgba(255,255,255,0.3)` | 毛玻璃边缘 |
| 文字 | `#FFFFFF` | 白 |
| 光斑 | `#A78BFA` / `#F472B6` | 装饰性模糊圆 |

常用渐变组合：蓝紫 `#667EEA→#764BA2`、橙粉 `#F093FB→#F5576C`、青蓝 `#4FACFE→#00F2FE`

**字体：**
```
font-family="'Inter', 'Segoe UI', sans-serif"
```

**布局建议：**
- 全屏渐变背景
- 毛玻璃卡片：半透明白底 + `feGaussianBlur` 模糊
- 装饰光斑用大半径圆形 + 低透明度 + blur
- 文字加 glow 滤镜增强可读性

---

### 4. `dark` — 暗色极客

适用：开发者工具、CLI 工具、DevOps

**SVG `<defs>` 模板：**
```xml
<filter id="neon">
  <feGaussianBlur stdDeviation="2" result="blur"/>
  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<pattern id="dark-grid" width="20" height="20" patternUnits="userSpaceOnUse">
  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1B2838" stroke-width="0.5"/>
</pattern>
```

**配色：**
| 角色 | 色值 | 说明 |
|------|------|------|
| 背景 | `#0D1117` | GitHub 深黑 |
| 表面 | `#161B22` | 卡片/终端底 |
| 边框 | `#30363D` | 分隔线 |
| 终端绿 | `#00FF41` | 主强调色 |
| 霓虹紫 | `#BD93F9` | 辅强调色 |
| 文字 | `#C9D1D9` / `#8B949E` | 浅灰/暗灰 |

**字体：**
```
font-family="'Consolas', 'Courier New', 'Fira Code', monospace"
```

**布局建议：**
- 深色背景 + 微弱网格 pattern
- 终端窗口：圆角矩形 + 三个信号灯圆点（红黄绿）
- 关键文字/边框加 neon 滤镜产生辉光
- 等宽字体模拟代码

---

### 5. `minimal` — 极简留白

适用：设计类、高端品牌、作品集

**SVG `<defs>` 模板：**
```xml
<!-- 无需滤镜 -->
```

**配色：**
| 角色 | 色值 | 说明 |
|------|------|------|
| 背景 | `#FFFFFF` | 纯白 |
| 文字 | `#000000` | 纯黑 |
| 辅助 | `#999999` | 中灰 |
| 强调 | `#FF4444`（或其他单一强调色） | 唯一亮色 |
| 线条 | `#E0E0E0` | 极细分隔线 |

**字体：**
```
font-family="'Inter', 'Helvetica Neue', sans-serif"
font-weight="300"
```

**布局建议：**
- 留白 >= 60% 面积
- 线条 `stroke-width="0.5"`，极细
- 只用一个强调色打破黑白
- 文字偏小，`letter-spacing` 增大
- 几何图形作为抽象点缀

---

### 6. `blueprint` — 蓝图技术

适用：架构图、技术方案、系统设计

**SVG `<defs>` 模板：**
```xml
<pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1565C0" stroke-width="0.3" opacity="0.5"/>
</pattern>
<pattern id="bp-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
  <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#1565C0" stroke-width="0.6" opacity="0.4"/>
</pattern>
```

**配色：**
| 角色 | 色值 | 说明 |
|------|------|------|
| 背景 | `#0A1929` | 深蓝 |
| 线条 | `#FFFFFF` | 白色结构线 |
| 标注 | `#42A5F5` | 亮蓝 |
| 网格 | `#1565C0` | 中蓝 |

**字体：**
```
font-family="'Consolas', 'Courier New', monospace"
```

**布局建议：**
- 蓝底 + 双层网格（小格 20px + 大格 100px）
- 白色矩形框 + 虚线连线表示架构关系
- 尺寸标注线（两端带短竖线的水平线 + 尺寸文字）
- 椭圆表示数据库/存储

---

## 交互流程

当用户请求生成封面图时，按以下策略处理：

### 风格选择

- **用户指定了风格** → 直接使用
- **用户没指定风格** → 根据内容自动推荐一种，并告知用户："根据文章内容，推荐使用 `xxx` 风格，是否确认？"
- **用户给了模糊描述**（如"科技感""酷一点"）→ 映射到最接近的风格：
  - 科技感/极客/酷 → `dark`
  - 简洁/高级/大气 → `minimal`
  - 炫彩/活泼/营销 → `gradient`
  - 手绘/轻松/教程 → `sketch`
  - 专业/正式/文档 → `flat`
  - 架构/方案/蓝图 → `blueprint`

### 内容获取

- **用户提供了文章路径** → 自动阅读文章，提取关键元素
- **用户只给了标题** → 基于标题生成，但主动询问："需要我阅读文章全文来提取更多视觉元素吗？"
- **用户给了详细描述** → 直接按描述设计

### 输出位置

- **文章场景** → 输出到文章同目录，文件名 `cover.svg` + 对应格式文件
- **用户指定了路径** → 使用指定路径
- **无上下文** → 输出到当前工作目录

### 输出格式

- 默认同时生成 SVG（源文件）+ PNG（通用兼容）
- 如果用户明确指定格式，按指定格式输出
- 博客场景建议提醒用户可用 `--all-formats` 一次生成多格式

---

## 尺寸适配

### 常见平台尺寸

| 平台 | 比例 | 推荐尺寸 | viewBox |
|------|------|---------|---------|
| Open Graph / 博客 | ~1.91:1 | 1200×630 | `0 0 1200 630` |
| Twitter 卡片 | 2:1 | 1200×600 | `0 0 1200 600` |
| 方形缩略图 | 1:1 | 800×800 | `0 0 800 800` |

### 比例切换调整策略

从默认 1200×630 调整到其他比例时：

- **1200×600 (Twitter)** — 高度减少 30px，微调垂直间距即可，布局基本不变
- **800×800 (方形)** — 需要重排布局：
  - 主体插图区和标题区改为上下等分（各约 400px 高）
  - 横向元素改为纵向排列或网格排列
  - 标题字号保持 >= 28px，但可减少副标题/描述文字

### 缩放规则（预览 → 生产尺寸）

`styles/` 目录下的模板是 400×210 预览尺寸。生成 1200×630 生产尺寸时，按以下倍率缩放：

| 属性 | 倍率 | 示例 |
|------|------|------|
| 字号 (font-size) | ×3 | 预览 12px → 生产 36px |
| 间距 (margin/padding) | ×3 | 预览 10px → 生产 30px |
| 线宽 (stroke-width) | ×2.5 | 预览 1px → 生产 2.5px |
| 圆角 (rx/ry) | ×3 | 预览 6px → 生产 18px |
| 滤镜 scale/stdDeviation | ×1.5 | 预览 1.5 → 生产 2.25 |
| 图标/图形尺寸 | ×3 | 预览 25r → 生产 75r |
| pattern 网格 | ×2 | 预览 20px → 生产 40px |

标题字号在生产尺寸下不低于 28px，正文/标签不低于 14px。

---

## 生成流程

### 1. 分析文章内容

阅读文章，提取：
- 文章标题和副标题
- 3-5 个核心视觉元素
- 信息流向（用户 → 平台 → 模型）
- 涉及的产品/技术

### 2. 选择风格

根据文章性质选择风格：
- 教程/笔记 → `sketch`
- 产品文档 → `flat`
- 发布/营销 → `gradient`
- 开发工具 → `dark`
- 设计/品牌 → `minimal`
- 架构/方案 → `blueprint`

可参考 `styles/` 目录下的风格模板预览效果。

### 3. 设计 SVG 封面

尺寸默认 1200x630（标准博客封面比例），viewBox 写在 SVG 根元素上：
```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
```

### 4. 转换输出

```bash
# 默认输出 PNG
node convert.js cover.svg

# 指定格式
node convert.js cover.svg cover.webp
node convert.js cover.svg --format jpeg

# 一键输出所有格式
node convert.js cover.svg --all-formats
# -> cover.png + cover.jpeg + cover.webp + cover.avif

# 指定输出目录
node convert.js cover.svg --output-dir ./dist

# 只指定宽度，高度自动按比例计算
node convert.js cover.svg --width 800

# 批量转换
node convert.js --dir articles/01-why-openclaw/
node convert.js --dir articles/ --format webp
node convert.js --dir articles/ --all-formats --output-dir ./dist
```

详细用法见 convert.js 头部注释。也可全局安装后直接用 `svg-cover-gen` 命令：
```bash
npm install -g .
svg-cover-gen cover.svg --all-formats
```

## 格式选择建议

| 格式 | 质量 | 体积 | 适用场景 |
|------|------|------|---------|
| PNG | 无损 | 较大 | 截图、含文字的图、需要透明背景 |
| JPEG | 有损 85 | 中等 | 照片类、不需要透明 |
| WebP | 有损 80 | 较小 | Web 展示、博客封面（推荐） |
| AVIF | 有损 50 | 最小 | 前沿 Web 优化、兼容性要求低的场景 |

## 设计要点

1. **内容强关联**：每个视觉元素必须来自文章实际内容，禁止生成与文章无关的通用装饰图
2. **信息流清晰**：如果文章描述一个流程，封面图应体现流程方向（箭头/连线）
3. **滤镜节制**：手绘滤镜的 `scale` 值控制在 1-2，太大会模糊；暗色风格 neon `stdDeviation` 控制在 2-3
4. **文字可读**：标题字号 >= 28px，正文/标签 >= 11px
5. **图标简笔画**：用 `<path>` / `<circle>` / `<rect>` 组合画图标，不用外部图片
6. **风格统一**：同一系列文章建议使用相同风格，保持视觉一致性

## 注意事项

- SVG 中的中文在 sharp 转 PNG 时依赖系统字体，Windows 上会 fallback 到系统中文字体
- 如果目标平台支持 SVG，优先直接用 SVG（矢量无损、体积小）
- PNG 输出 density 设 150 保证清晰度
- WebP 是博客封面的最佳平衡选择（体积小、质量好、兼容性佳）
