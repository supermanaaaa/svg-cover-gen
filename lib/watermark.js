/**
 * Watermark injection for SVG images.
 * Two modes: corner text watermark, bottom brand bar.
 * Injects SVG elements before </svg> closing tag — vector-clean at any resolution.
 */

const { parseViewBox } = require('./converter');

/**
 * Inject watermark into SVG string.
 *
 * @param {string} svgStr - Raw SVG string
 * @param {object} options
 * @param {string} [options.text] - Corner watermark text
 * @param {string} [options.bar] - Brand bar text (bottom strip)
 * @param {string} [options.position='br'] - Corner position: tl|tr|bl|br
 * @param {number} [options.opacity=0.15] - Watermark opacity
 * @param {number} [options.fontSize] - Override font size (auto-calculated if omitted)
 * @param {string} [options.fontFamily] - Override font family
 * @param {number} [options.barHeight] - Override bar height
 * @param {number} [options.barOpacity=0.6] - Bar background opacity
 * @returns {string} SVG with watermark injected
 */
function injectWatermark(svgStr, options = {}) {
  const {
    text,
    bar,
    position = 'br',
    opacity = 0.15,
    fontFamily = "'Inter', 'Segoe UI', sans-serif",
  } = options;

  const viewBox = parseViewBox(svgStr);
  const w = viewBox ? viewBox.width : 1200;
  const h = viewBox ? viewBox.height : 630;

  let watermarkSvg = '';

  if (text) {
    const fontSize = options.fontSize || Math.max(12, Math.round(Math.min(w, h) * 0.025));
    const padding = fontSize * 1.2;

    const posMap = {
      tl: { x: padding, y: padding + fontSize, anchor: 'start' },
      tr: { x: w - padding, y: padding + fontSize, anchor: 'end' },
      bl: { x: padding, y: h - padding, anchor: 'start' },
      br: { x: w - padding, y: h - padding, anchor: 'end' },
    };
    const pos = posMap[position] || posMap.br;

    watermarkSvg += `
  <text x="${pos.x}" y="${pos.y}" font-size="${fontSize}" font-family="${fontFamily}"
    fill="#FFFFFF" opacity="${opacity}" text-anchor="${pos.anchor}"
    style="pointer-events:none;user-select:none">${escapeXml(text)}</text>`;
  }

  if (bar) {
    const barH = options.barHeight || Math.max(28, Math.round(h * 0.05));
    const barOpacity = options.barOpacity || 0.6;
    const barFontSize = options.fontSize || Math.round(barH * 0.5);
    const barY = h - barH;

    watermarkSvg += `
  <rect x="0" y="${barY}" width="${w}" height="${barH}" fill="#000000" opacity="${barOpacity}"/>
  <text x="${w / 2}" y="${barY + barH * 0.68}" font-size="${barFontSize}" font-family="${fontFamily}"
    fill="#FFFFFF" text-anchor="middle"
    style="pointer-events:none;user-select:none">${escapeXml(bar)}</text>`;
  }

  if (!watermarkSvg) return svgStr;

  // Inject before </svg>
  return svgStr.replace(/<\/svg>\s*$/, watermarkSvg + '\n</svg>');
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = { injectWatermark };
