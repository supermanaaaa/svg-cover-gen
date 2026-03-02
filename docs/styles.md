# 风格完整规范

Content to Image 提供 6 种视觉风格，每种包含完整的配色方案、字体规范、SVG defs 和布局建议。

所有风格的 JS 配置在 `lib/styles.js`，预览 SVG 在 `styles/` 目录。

---

## 1. sketch — 手绘素描

**适用**：教程、个人博客、学习笔记

### SVG Defs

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

### 配色表

| 角色 | 色值 | 说明 |
|------|------|------|
| background | `#FDF6E3` | 暖白纸质 |
| primary | `#1976D2` | 蓝色系（按主题可调） |
| secondary | `#43A047` | 绿色系 |
| text | `#263238` | 深灰 |
| accent / accentBg | `#1565C0` / `#E3F2FD` | 标签色 |
| border | `#5D4037` | 铅笔棕 |

### 字体

- 标题/正文：`'Comic Sans MS', 'Segoe UI', cursive, sans-serif`
- 代码：`'Consolas', 'Courier New', monospace`

### 布局建议

- 背景加点阵 pattern 模拟纸张
- 边框用 `<path>` 画不规则矩形，应用 pencil 滤镜
- 连线用虚线 `stroke-dasharray="6,4"` 配合 pencil 滤镜
- 图标用简笔画组合
- 滤镜 `scale` 控制在 1-2

---

## 2. flat — 扁平现代

**适用**：SaaS 产品、技术文档、官方网站

### SVG Defs

无需特殊 defs，纯形状和颜色。

### 配色表

| 角色 | 色值 | 说明 |
|------|------|------|
| background | `#FFFFFF` | 纯白 |
| primary | `#1976D2` | 蓝色系 |
| secondary | `#43A047` | 绿色系 |
| text | `#263238` | 深灰 |
| accent / accentBg | `#E3F2FD` / `#E8F5E9` | 浅色块 |
| border | `#E0E0E0` | 浅灰 |

### 字体

- 标题/正文：`'Inter', 'Segoe UI', 'Noto Sans SC', sans-serif`
- 代码：`'Consolas', monospace`

### 布局建议

- 圆角卡片 `rx="12"` 排列
- 纯色填充，无阴影无渐变
- 大标题 → 描述 → 按钮层次

---

## 3. gradient — 渐变玻璃

**适用**：产品发布、营销页面、品牌展示

### SVG Defs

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

### 配色表

| 角色 | 色值 | 说明 |
|------|------|------|
| background | `#667EEA` → `#764BA2` | 蓝紫渐变 |
| card | `rgba(255,255,255,0.15)` | 半透明白 |
| border | `rgba(255,255,255,0.3)` | 毛玻璃边缘 |
| text | `#FFFFFF` | 白 |
| glow | `#A78BFA` / `#F472B6` | 装饰光斑 |

常用渐变组合：蓝紫 `#667EEA→#764BA2`、橙粉 `#F093FB→#F5576C`、青蓝 `#4FACFE→#00F2FE`

### 字体

- 标题/正文：`'Inter', 'Segoe UI', sans-serif`

### 布局建议

- 全屏渐变背景
- 毛玻璃卡片：半透明白底 + blur
- 装饰光斑用大半径圆 + 低 opacity + blur

---

## 4. dark — 暗色极客

**适用**：开发者工具、CLI、DevOps

### SVG Defs

```xml
<filter id="neon">
  <feGaussianBlur stdDeviation="2" result="blur"/>
  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<pattern id="dark-grid" width="20" height="20" patternUnits="userSpaceOnUse">
  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1B2838" stroke-width="0.5"/>
</pattern>
```

### 配色表

| 角色 | 色值 | 说明 |
|------|------|------|
| background | `#0D1117` | GitHub 深黑 |
| surface | `#161B22` | 卡片/终端底 |
| border | `#30363D` | 分隔线 |
| primary | `#00FF41` | 终端绿 |
| secondary | `#BD93F9` | 霓虹紫 |
| text | `#C9D1D9` | 浅灰 |
| muted | `#8B949E` | 暗灰 |

### 字体

- 全部：`'Consolas', 'Courier New', 'Fira Code', monospace`

### 布局建议

- 深色背景 + 微弱网格
- 终端窗口：圆角矩形 + 三色信号灯
- 关键元素加 neon 滤镜，`stdDeviation` 控制在 2-3

---

## 5. minimal — 极简留白

**适用**：设计类、高端品牌、作品集

### SVG Defs

无需特殊 defs。

### 配色表

| 角色 | 色值 | 说明 |
|------|------|------|
| background | `#FFFFFF` | 纯白 |
| text | `#000000` | 纯黑 |
| muted | `#999999` | 中灰 |
| accent | `#FF4444` | 唯一亮色 |
| border | `#E0E0E0` | 极细线 |

### 字体

- 标题/正文：`'Inter', 'Helvetica Neue', sans-serif`，`font-weight: 300`

### 布局建议

- 留白 >= 60% 面积
- 线条 `stroke-width="0.5"`
- 只用一个强调色
- `letter-spacing` 增大

---

## 6. blueprint — 蓝图技术

**适用**：架构图、技术方案、系统设计

### SVG Defs

```xml
<pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1565C0" stroke-width="0.3" opacity="0.5"/>
</pattern>
<pattern id="bp-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
  <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#1565C0" stroke-width="0.6" opacity="0.4"/>
</pattern>
```

### 配色表

| 角色 | 色值 | 说明 |
|------|------|------|
| background | `#0A1929` | 深蓝 |
| primary | `#FFFFFF` | 白色结构线 |
| secondary | `#42A5F5` | 亮蓝 |
| border | `#1565C0` | 中蓝 |

### 字体

- 全部：`'Consolas', 'Courier New', monospace`

### 布局建议

- 蓝底 + 双层网格（小格 20px + 大格 100px）
- 白色矩形框 + 虚线连线
- 尺寸标注线（两端短竖线 + 水平线 + 文字）

---

## 缩放规则

`styles/` 目录下模板为 400×210 预览尺寸。生产尺寸缩放倍率：

| 属性 | 倍率 | 示例 |
|------|------|------|
| 字号 | ×3 | 12px → 36px |
| 间距 | ×3 | 10px → 30px |
| 线宽 | ×2.5 | 1px → 2.5px |
| 圆角 | ×3 | 6px → 18px |
| 滤镜 scale | ×1.5 | 1.5 → 2.25 |
| 图标 | ×3 | 25r → 75r |
| pattern | ×2 | 20px → 40px |

标题 >= 28px，正文/标签 >= 14px。

## idPrefix 机制

轮播图场景下多个 slide 使用同一风格，SVG `id` 会冲突。`defs(idPrefix)` 和 `backgroundSvg(w, h, idPrefix)` 方法接受前缀参数：

```js
const style = getStyle('dark');
style.defs('s0-');    // -> <filter id="s0-neon">
style.defs('s1-');    // -> <filter id="s1-neon">
```

`backgroundSvg` 中的 `url(#id)` 引用也会自动加前缀。
