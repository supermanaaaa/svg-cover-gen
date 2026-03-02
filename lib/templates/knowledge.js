/**
 * Knowledge card template (1080×1440 default, XHS portrait).
 * Data: { title, points: [{label, text}], tags?: [string] }
 */

const { getStyle } = require('../styles');
const { wrapText, escapeXml, estimateTextWidth } = require('../text-layout');

const DEFAULT_WIDTH = 1080;
const DEFAULT_HEIGHT = 1440;

function render(data, style, options = {}) {
  const s = typeof style === 'string' ? getStyle(style) : style;
  const w = options.width || DEFAULT_WIDTH;
  const h = options.height || DEFAULT_HEIGHT;
  const p = options.idPrefix || '';

  const { title = '知识卡片', points = [], tags = [] } = data;

  const padding = 60;
  const titleFontSize = 40;
  const labelFontSize = 20;
  const textFontSize = 24;
  const cardPadding = 24;
  const cardGap = 20;
  const cardWidth = w - padding * 2;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
  <defs>${s.defs(p)}</defs>
  ${s.backgroundSvg(w, h, p)}`;

  // Title
  const titleLines = wrapText(title, w - padding * 2, titleFontSize, { maxLines: 2 });
  let curY = padding + titleFontSize;
  titleLines.forEach((line, i) => {
    svg += `
  <text x="${padding}" y="${curY + i * (titleFontSize * 1.4)}" font-size="${titleFontSize}" font-weight="bold"
    fill="${s.colors.text}" font-family="${s.fonts.title}">${escapeXml(line.text)}</text>`;
  });
  curY += titleLines.length * (titleFontSize * 1.4) + 25;

  // Accent line under title
  svg += `
  <rect x="${padding}" y="${curY}" width="60" height="4" rx="2" fill="${s.colors.primary}" opacity="0.7"/>`;
  curY += 30;

  // Knowledge points as cards
  const maxY = h - padding - (tags.length > 0 ? 70 : 20);

  points.forEach((point, idx) => {
    if (curY > maxY - 80) return;

    const textLines = wrapText(point.text || '', cardWidth - cardPadding * 2, textFontSize, { maxLines: 4 });
    const cardContentH = (point.label ? labelFontSize * 1.4 + 8 : 0) +
      textLines.length * (textFontSize * 1.4);
    const cardH = cardContentH + cardPadding * 2;

    // Card background
    svg += `
  <rect x="${padding}" y="${curY}" width="${cardWidth}" height="${cardH}" rx="12"
    fill="${s.colors.surface || s.colors.accentBg || s.colors.background}" opacity="0.8"
    stroke="${s.colors.border || 'none'}" stroke-width="1"/>`;

    // Label (small, colored)
    let innerY = curY + cardPadding + labelFontSize;
    if (point.label) {
      const labelW = estimateTextWidth(point.label, labelFontSize) + 16;
      svg += `
  <rect x="${padding + cardPadding}" y="${innerY - labelFontSize}" width="${labelW}" height="${labelFontSize + 6}" rx="4"
    fill="${s.colors.primary}" opacity="0.15"/>
  <text x="${padding + cardPadding + 8}" y="${innerY - 2}" font-size="${labelFontSize}" font-weight="bold"
    fill="${s.colors.primary}" font-family="${s.fonts.body}">${escapeXml(point.label)}</text>`;
      innerY += labelFontSize * 1.4 + 8;
    }

    // Point text
    textLines.forEach((line, li) => {
      svg += `
  <text x="${padding + cardPadding}" y="${innerY + li * (textFontSize * 1.4)}" font-size="${textFontSize}"
    fill="${s.colors.text}" font-family="${s.fonts.body}">${escapeXml(line.text)}</text>`;
    });

    curY += cardH + cardGap;
  });

  // Tags at bottom
  if (tags.length > 0) {
    let tagX = padding;
    const tagY = h - padding;
    const tagFontSize = 16;
    tags.forEach((tag) => {
      const tw = estimateTextWidth(tag, tagFontSize) + 24;
      svg += `
  <rect x="${tagX}" y="${tagY - tagFontSize - 6}" width="${tw}" height="${tagFontSize + 12}" rx="6"
    fill="${s.colors.accentBg || s.colors.accent}" opacity="0.6"/>
  <text x="${tagX + 12}" y="${tagY}" font-size="${tagFontSize}"
    fill="${s.colors.accent || s.colors.primary}" font-family="${s.fonts.body}">${escapeXml(tag)}</text>`;
      tagX += tw + 10;
    });
  }

  // Style decorations
  if (s.decorations) {
    svg += s.decorations(w, h, p, 5);
  }

  svg += '\n</svg>';
  return svg;
}

module.exports = { render, defaultWidth: DEFAULT_WIDTH, defaultHeight: DEFAULT_HEIGHT };
