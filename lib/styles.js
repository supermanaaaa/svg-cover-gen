/**
 * 6 visual styles for content-to-image generation.
 * Each style provides colors, fonts, SVG defs, and background generators.
 * defs() and backgroundSvg() accept an idPrefix to avoid SVG ID conflicts in carousels.
 */

const styles = {
  sketch: {
    name: 'sketch',
    nameCN: '手绘素描',
    description: '教程、个人博客、学习笔记',
    colors: {
      background: '#FDF6E3',
      primary: '#1976D2',
      secondary: '#43A047',
      text: '#263238',
      accent: '#1565C0',
      accentBg: '#E3F2FD',
      border: '#5D4037',
      muted: '#8D6E63',
    },
    fonts: {
      title: "'Comic Sans MS', 'Segoe UI', cursive, sans-serif",
      body: "'Comic Sans MS', 'Segoe UI', cursive, sans-serif",
      code: "'Consolas', 'Courier New', monospace",
    },
    defs(p = '') {
      return `
    <filter id="${p}pencil">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="5" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="${p}rough">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <pattern id="${p}dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="0.5" fill="#C8B898" opacity="0.4"/>
    </pattern>`;
    },
    backgroundSvg(w, h, p = '') {
      return `<rect width="${w}" height="${h}" fill="#FDF6E3"/>
  <rect width="${w}" height="${h}" fill="url(#${p}dot-grid)"/>`;
    },
  },

  flat: {
    name: 'flat',
    nameCN: '扁平现代',
    description: 'SaaS 产品、技术文档、官方网站',
    colors: {
      background: '#FFFFFF',
      primary: '#1976D2',
      secondary: '#43A047',
      text: '#263238',
      accent: '#E3F2FD',
      accentBg: '#E8F5E9',
      border: '#E0E0E0',
      muted: '#757575',
    },
    fonts: {
      title: "'Inter', 'Segoe UI', 'Noto Sans SC', sans-serif",
      body: "'Inter', 'Segoe UI', 'Noto Sans SC', sans-serif",
      code: "'Consolas', 'Courier New', monospace",
    },
    defs(p = '') {
      return '';
    },
    backgroundSvg(w, h, p = '') {
      return `<rect width="${w}" height="${h}" fill="#FFFFFF"/>`;
    },
  },

  gradient: {
    name: 'gradient',
    nameCN: '渐变玻璃',
    description: '产品发布、营销页面、品牌展示',
    colors: {
      background: '#667EEA',
      backgroundEnd: '#764BA2',
      primary: '#FFFFFF',
      secondary: '#A78BFA',
      text: '#FFFFFF',
      accent: 'rgba(255,255,255,0.15)',
      accentBg: 'rgba(255,255,255,0.08)',
      border: 'rgba(255,255,255,0.3)',
      muted: 'rgba(255,255,255,0.7)',
      glow1: '#A78BFA',
      glow2: '#F472B6',
    },
    fonts: {
      title: "'Inter', 'Segoe UI', sans-serif",
      body: "'Inter', 'Segoe UI', sans-serif",
      code: "'Consolas', monospace",
    },
    defs(p = '') {
      return `
    <linearGradient id="${p}bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#667EEA"/>
      <stop offset="100%" stop-color="#764BA2"/>
    </linearGradient>
    <linearGradient id="${p}card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.25)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0.08)"/>
    </linearGradient>
    <filter id="${p}glass">
      <feGaussianBlur in="SourceGraphic" stdDeviation="4"/>
    </filter>
    <filter id="${p}glow">
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`;
    },
    backgroundSvg(w, h, p = '') {
      return `<rect width="${w}" height="${h}" fill="url(#${p}bg-grad)"/>
  <circle cx="${w * 0.15}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.15}" fill="#A78BFA" opacity="0.15" filter="url(#${p}glass)"/>
  <circle cx="${w * 0.85}" cy="${h * 0.7}" r="${Math.min(w, h) * 0.12}" fill="#F472B6" opacity="0.12" filter="url(#${p}glass)"/>`;
    },
  },

  dark: {
    name: 'dark',
    nameCN: '暗色极客',
    description: '开发者工具、CLI、DevOps',
    colors: {
      background: '#0D1117',
      surface: '#161B22',
      border: '#30363D',
      primary: '#00FF41',
      secondary: '#BD93F9',
      text: '#C9D1D9',
      accent: '#00FF41',
      muted: '#8B949E',
      red: '#FF5F57',
      yellow: '#FEBC2E',
      green: '#28C840',
    },
    fonts: {
      title: "'Consolas', 'Courier New', 'Fira Code', monospace",
      body: "'Consolas', 'Courier New', monospace",
      code: "'Consolas', 'Courier New', monospace",
    },
    defs(p = '') {
      return `
    <filter id="${p}neon">
      <feGaussianBlur stdDeviation="2" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <pattern id="${p}dark-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1B2838" stroke-width="0.5"/>
    </pattern>`;
    },
    backgroundSvg(w, h, p = '') {
      return `<rect width="${w}" height="${h}" fill="#0D1117"/>
  <rect width="${w}" height="${h}" fill="url(#${p}dark-grid)"/>`;
    },
  },

  minimal: {
    name: 'minimal',
    nameCN: '极简留白',
    description: '设计类、高端品牌、作品集',
    colors: {
      background: '#FFFFFF',
      primary: '#000000',
      secondary: '#999999',
      text: '#000000',
      accent: '#FF4444',
      border: '#E0E0E0',
      muted: '#999999',
    },
    fonts: {
      title: "'Inter', 'Helvetica Neue', sans-serif",
      body: "'Inter', 'Helvetica Neue', sans-serif",
      code: "'Consolas', monospace",
    },
    defs(p = '') {
      return '';
    },
    backgroundSvg(w, h, p = '') {
      return `<rect width="${w}" height="${h}" fill="#FFFFFF"/>`;
    },
  },

  blueprint: {
    name: 'blueprint',
    nameCN: '蓝图技术',
    description: '架构图、技术方案、系统设计',
    colors: {
      background: '#0A1929',
      primary: '#FFFFFF',
      secondary: '#42A5F5',
      text: '#FFFFFF',
      accent: '#42A5F5',
      border: '#1565C0',
      muted: '#90CAF9',
    },
    fonts: {
      title: "'Consolas', 'Courier New', monospace",
      body: "'Consolas', 'Courier New', monospace",
      code: "'Consolas', 'Courier New', monospace",
    },
    defs(p = '') {
      return `
    <pattern id="${p}bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1565C0" stroke-width="0.3" opacity="0.5"/>
    </pattern>
    <pattern id="${p}bp-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
      <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#1565C0" stroke-width="0.6" opacity="0.4"/>
    </pattern>`;
    },
    backgroundSvg(w, h, p = '') {
      return `<rect width="${w}" height="${h}" fill="#0A1929"/>
  <rect width="${w}" height="${h}" fill="url(#${p}bp-grid)"/>
  <rect width="${w}" height="${h}" fill="url(#${p}bp-grid-major)"/>`;
    },
  },
};

/**
 * Generate style-appropriate decorative SVG elements.
 * Each style's decorations are designed to fill empty space and add visual richness.
 * seed changes element positions for variety across slides.
 */

// sketch decorations
styles.sketch.decorations = function(w, h, p = '', seed = 0) {
  const s = seed * 37;
  return `
  <!-- sketch decorations: doodle stars, circles, arrows -->
  <path d="M${w - 90 + (s % 20)},${55 + (s % 30)} l6,-18 l6,18 l-18,-11 l18,0 Z"
    fill="none" stroke="#E8A735" stroke-width="1.5" opacity="0.35" filter="url(#${p}pencil)"/>
  <path d="M${80 + (s % 40)},${h - 120 + (s % 25)} l5,-15 l5,15 l-15,-9 l15,0 Z"
    fill="none" stroke="#1976D2" stroke-width="1.5" opacity="0.3" filter="url(#${p}pencil)"/>
  <circle cx="${w - 70 + (s % 30)}" cy="${h - 80 + (s % 20)}" r="12" fill="none"
    stroke="#43A047" stroke-width="1.5" stroke-dasharray="3,3" opacity="0.3" filter="url(#${p}pencil)"/>
  <circle cx="${w - 55 + (s % 15)}" cy="${110 + (s % 40)}" r="8" fill="#E3F2FD" opacity="0.4" filter="url(#${p}rough)"/>
  <path d="M${w * 0.7 + (s % 40)},${h * 0.12} Q${w * 0.75},${h * 0.08} ${w * 0.8 + (s % 20)},${h * 0.12}"
    fill="none" stroke="#5D4037" stroke-width="1.2" opacity="0.25" filter="url(#${p}pencil)"/>
  <line x1="${w - 120}" y1="${h - 55}" x2="${w - 65}" y2="${h - 55}"
    stroke="#5D4037" stroke-width="1.2" stroke-dasharray="6,4" opacity="0.2" filter="url(#${p}pencil)"/>
  <rect x="${w - 110 + (s % 15)}" y="${h * 0.45 + (s % 30)}" width="16" height="16" rx="2"
    fill="none" stroke="#8D6E63" stroke-width="1.2" opacity="0.2" transform="rotate(15,${w - 102},${h * 0.45 + 8})" filter="url(#${p}pencil)"/>
  <circle cx="${55 + (s % 20)}" cy="${h * 0.35 + (s % 30)}" r="5" fill="#FDD835" opacity="0.3"/>
  <circle cx="${w - 45 + (s % 10)}" cy="${h * 0.65 + (s % 20)}" r="4" fill="#E57373" opacity="0.25"/>`;
};

// flat decorations
styles.flat.decorations = function(w, h, p = '', seed = 0) {
  const s = seed * 37;
  return `
  <!-- flat decorations: geometric colored shapes -->
  <rect x="${w - 130 + (s % 20)}" y="${40 + (s % 25)}" width="60" height="60" rx="12"
    fill="#E3F2FD" opacity="0.5" transform="rotate(15,${w - 100},70)"/>
  <circle cx="${80 + (s % 30)}" cy="${h - 90 + (s % 20)}" r="30" fill="#E8F5E9" opacity="0.5"/>
  <rect x="${w - 80 + (s % 15)}" y="${h - 110 + (s % 20)}" width="36" height="36" rx="8"
    fill="#FFF3E0" opacity="0.5" transform="rotate(-10,${w - 62},${h - 92})"/>
  <circle cx="${w - 60 + (s % 10)}" cy="${h * 0.4 + (s % 30)}" r="16" fill="#F3E5F5" opacity="0.4"/>
  <circle cx="${55 + (s % 15)}" cy="${h * 0.2 + (s % 20)}" r="10" fill="#E3F2FD" opacity="0.5"/>`;
};

// gradient decorations
styles.gradient.decorations = function(w, h, p = '', seed = 0) {
  const s = seed * 37;
  return `
  <!-- gradient decorations: floating orbs and sparkles -->
  <circle cx="${w * 0.9 + (s % 30)}" cy="${h * 0.15 + (s % 20)}" r="${Math.min(w, h) * 0.04}"
    fill="#F472B6" opacity="0.1" filter="url(#${p}glass)"/>
  <circle cx="${w * 0.1 + (s % 20)}" cy="${h * 0.8 + (s % 25)}" r="${Math.min(w, h) * 0.05}"
    fill="#A78BFA" opacity="0.08" filter="url(#${p}glass)"/>
  <circle cx="${w * 0.6 + (s % 40)}" cy="${h * 0.05 + (s % 15)}" r="3" fill="#FFFFFF" opacity="0.5"/>
  <circle cx="${w * 0.85 + (s % 20)}" cy="${h * 0.5 + (s % 30)}" r="2.5" fill="#FFFFFF" opacity="0.4"/>
  <circle cx="${w * 0.15 + (s % 15)}" cy="${h * 0.55 + (s % 20)}" r="2" fill="#FFFFFF" opacity="0.35"/>
  <circle cx="${w * 0.75 + (s % 25)}" cy="${h * 0.88 + (s % 10)}" r="3" fill="#FFFFFF" opacity="0.3"/>`;
};

// dark decorations
styles.dark.decorations = function(w, h, p = '', seed = 0) {
  const s = seed * 37;
  return `
  <!-- dark decorations: neon dots, scan line, small brackets -->
  <circle cx="${w - 50 + (s % 20)}" cy="${50 + (s % 25)}" r="3"
    fill="#00FF41" opacity="0.4" filter="url(#${p}neon)"/>
  <circle cx="${60 + (s % 15)}" cy="${h - 60 + (s % 20)}" r="3"
    fill="#BD93F9" opacity="0.4" filter="url(#${p}neon)"/>
  <circle cx="${w - 70 + (s % 25)}" cy="${h * 0.6 + (s % 30)}" r="2"
    fill="#00FF41" opacity="0.3"/>
  <line x1="0" y1="${h * 0.25 + (s % 40)}" x2="${w}" y2="${h * 0.25 + (s % 40)}"
    stroke="#00FF41" stroke-width="0.5" opacity="0.03"/>
  <line x1="0" y1="${h * 0.75 + (s % 30)}" x2="${w}" y2="${h * 0.75 + (s % 30)}"
    stroke="#BD93F9" stroke-width="0.5" opacity="0.03"/>
  <text x="${w - 55 + (s % 10)}" y="${h - 45 + (s % 15)}" font-size="14"
    fill="#30363D" font-family="'Consolas', monospace" opacity="0.4">&lt;/&gt;</text>
  <text x="${45 + (s % 20)}" y="${55 + (s % 15)}" font-size="12"
    fill="#30363D" font-family="'Consolas', monospace" opacity="0.3">/*</text>`;
};

// minimal decorations
styles.minimal.decorations = function(w, h, p = '', seed = 0) {
  const s = seed * 37;
  return `
  <!-- minimal decorations: thin geometric lines and dots -->
  <line x1="${w - 100 + (s % 20)}" y1="${40 + (s % 15)}" x2="${w - 40}" y2="${40 + (s % 15)}"
    stroke="#E0E0E0" stroke-width="0.5" opacity="0.6"/>
  <circle cx="${w - 35}" cy="${40 + (s % 15)}" r="2.5" fill="#FF4444" opacity="0.5"/>
  <line x1="${50 + (s % 15)}" y1="${h - 50 + (s % 10)}" x2="${130 + (s % 20)}" y2="${h - 50 + (s % 10)}"
    stroke="#E0E0E0" stroke-width="0.5" opacity="0.5"/>
  <circle cx="${w - 60 + (s % 10)}" cy="${h * 0.5 + (s % 20)}" r="1.5" fill="#000000" opacity="0.1"/>`;
};

// blueprint decorations
styles.blueprint.decorations = function(w, h, p = '', seed = 0) {
  const s = seed * 37;
  const dY = 50 + (s % 20);
  const dX = w - 120 + (s % 30);
  return `
  <!-- blueprint decorations: dimension markers, crosshairs -->
  <line x1="${dX}" y1="${dY}" x2="${dX + 70}" y2="${dY}"
    stroke="#42A5F5" stroke-width="0.8" opacity="0.4"/>
  <line x1="${dX}" y1="${dY - 5}" x2="${dX}" y2="${dY + 5}"
    stroke="#42A5F5" stroke-width="0.8" opacity="0.4"/>
  <line x1="${dX + 70}" y1="${dY - 5}" x2="${dX + 70}" y2="${dY + 5}"
    stroke="#42A5F5" stroke-width="0.8" opacity="0.4"/>
  <text x="${dX + 35}" y="${dY - 8}" text-anchor="middle" font-size="10"
    fill="#42A5F5" font-family="'Consolas', monospace" opacity="0.4">70px</text>
  <circle cx="${55 + (s % 15)}" cy="${h - 55 + (s % 15)}" r="8" fill="none"
    stroke="#42A5F5" stroke-width="0.6" opacity="0.3"/>
  <line x1="${51 + (s % 15)}" y1="${h - 55 + (s % 15)}" x2="${59 + (s % 15)}" y2="${h - 55 + (s % 15)}"
    stroke="#42A5F5" stroke-width="0.6" opacity="0.3"/>
  <line x1="${55 + (s % 15)}" y1="${h - 59 + (s % 15)}" x2="${55 + (s % 15)}" y2="${h - 51 + (s % 15)}"
    stroke="#42A5F5" stroke-width="0.6" opacity="0.3"/>
  <circle cx="${w - 45 + (s % 10)}" cy="${h * 0.65 + (s % 20)}" r="3" fill="none"
    stroke="#90CAF9" stroke-width="0.5" opacity="0.4"/>`;
};

/** Get a style by name, case-insensitive. */
function getStyle(name) {
  const key = (name || '').toLowerCase().trim();
  if (!styles[key]) {
    throw new Error(`未知风格 "${name}"，可选: ${Object.keys(styles).join(', ')}`);
  }
  return styles[key];
}

/** List all available style names. */
function listStyles() {
  return Object.keys(styles);
}

module.exports = { styles, getStyle, listStyles };
