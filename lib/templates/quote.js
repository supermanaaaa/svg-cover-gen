/**
 * Quote / golden-sentence card template (1080×1440 default, XHS portrait).
 * Data: { text, attribution?, decorations?: boolean }
 */

const { getStyle } = require('../styles');
const { wrapText, escapeXml } = require('../text-layout');

const DEFAULT_WIDTH = 1080;
const DEFAULT_HEIGHT = 1440;

function render(data, style, options = {}) {
  const s = typeof style === 'string' ? getStyle(style) : style;
  const w = options.width || DEFAULT_WIDTH;
  const h = options.height || DEFAULT_HEIGHT;
  const p = options.idPrefix || '';

  const { text = '', attribution, decorations = true } = data;

  const padding = 80;
  const quoteFontSize = 36;
  const attrFontSize = 22;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
  <defs>${s.defs(p)}</defs>
  ${s.backgroundSvg(w, h, p)}`;

  // Decorative opening quotation mark
  if (decorations) {
    svg += `
  <text x="${padding}" y="${h * 0.22}" font-size="180" fill="${s.colors.primary}" opacity="0.1"
    font-family="Georgia, serif">\u201C</text>`;
  }

  // Main quote text — centered vertically
  const quoteLines = wrapText(text, w - padding * 2, quoteFontSize, { maxLines: 10, lineHeight: 1.8 });
  const totalTextHeight = quoteLines.length * (quoteFontSize * 1.8);
  const startY = (h - totalTextHeight) / 2 + quoteFontSize;

  quoteLines.forEach((line, i) => {
    svg += `
  <text x="${w / 2}" y="${startY + i * (quoteFontSize * 1.8)}" text-anchor="middle" font-size="${quoteFontSize}"
    fill="${s.colors.text}" font-family="${s.fonts.title}" font-weight="300"
    letter-spacing="2">${escapeXml(line.text)}</text>`;
  });

  // Attribution
  if (attribution) {
    const attrY = startY + totalTextHeight + 50;
    svg += `
  <line x1="${w / 2 - 30}" y1="${attrY - 20}" x2="${w / 2 + 30}" y2="${attrY - 20}"
    stroke="${s.colors.primary}" stroke-width="2" opacity="0.5"/>
  <text x="${w / 2}" y="${attrY}" text-anchor="middle" font-size="${attrFontSize}"
    fill="${s.colors.muted || s.colors.text}" font-family="${s.fonts.body}" opacity="0.7">— ${escapeXml(attribution)}</text>`;
  }

  // Decorative closing quotation mark
  if (decorations) {
    svg += `
  <text x="${w - padding - 60}" y="${h * 0.85}" font-size="180" fill="${s.colors.primary}" opacity="0.1"
    font-family="Georgia, serif">\u201D</text>`;
  }

  // Corner accent
  svg += `
  <rect x="${padding}" y="${h - 4}" width="${w * 0.3}" height="4" fill="${s.colors.primary}" opacity="0.6" rx="2"/>`;

  // Style decorations
  if (s.decorations) {
    svg += s.decorations(w, h, p, 4);
  }

  svg += '\n</svg>';
  return svg;
}

module.exports = { render, defaultWidth: DEFAULT_WIDTH, defaultHeight: DEFAULT_HEIGHT };
