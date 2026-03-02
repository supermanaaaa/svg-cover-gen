/**
 * Comparison template (1080×1440 default, XHS portrait).
 * Data: { title, left: {label, items: [string]}, right: {label, items: [string]}, verdict? }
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

  const { title = '对比', left = {}, right = {}, verdict } = data;

  const padding = 60;
  const titleFontSize = 40;
  const labelFontSize = 28;
  const itemFontSize = 24;
  const colGap = 50;  // wider gap to avoid center-line overlap
  const colWidth = (w - padding * 2 - colGap) / 2;
  const bulletR = 5;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
  <defs>${s.defs(p)}</defs>
  ${s.backgroundSvg(w, h, p)}`;

  // Title
  const titleLines = wrapText(title, w - padding * 2, titleFontSize, { maxLines: 2 });
  let curY = padding + titleFontSize;
  titleLines.forEach((line, i) => {
    svg += `
  <text x="${w / 2}" y="${curY + i * (titleFontSize * 1.4)}" text-anchor="middle" font-size="${titleFontSize}" font-weight="bold"
    fill="${s.colors.text}" font-family="${s.fonts.title}">${escapeXml(line.text)}</text>`;
  });
  curY += titleLines.length * (titleFontSize * 1.4) + 40;

  // VS badge (centered, above columns)
  const vsBadgeY = curY;
  svg += `
  <circle cx="${w / 2}" cy="${vsBadgeY}" r="30" fill="${s.colors.primary}" opacity="0.12"/>
  <text x="${w / 2}" y="${vsBadgeY + 9}" text-anchor="middle" font-size="24" font-weight="bold"
    fill="${s.colors.primary}" font-family="${s.fonts.title}">VS</text>`;

  // Column start — well below VS badge
  const colStartY = vsBadgeY + 55;

  // Center divider line (starts below VS badge, ends above verdict)
  const dividerEndY = h - padding - (verdict ? 90 : 30);
  svg += `
  <line x1="${w / 2}" y1="${colStartY}" x2="${w / 2}" y2="${dividerEndY}"
    stroke="${s.colors.border || s.colors.muted}" stroke-width="1.5" opacity="0.2" stroke-dasharray="8,8"/>`;

  const leftX = padding;
  const rightX = padding + colWidth + colGap;

  function renderColumn(col, x, isRight) {
    const label = col.label || (isRight ? '方案B' : '方案A');
    const items = col.items || [];
    const labelColor = isRight ? (s.colors.secondary || s.colors.primary) : s.colors.primary;

    let cy = colStartY;

    // Label background pill
    const labelW = label.length * labelFontSize * 0.7 + 36;
    const labelCenterX = x + colWidth / 2;
    svg += `
  <rect x="${labelCenterX - labelW / 2}" y="${cy - labelFontSize * 0.7}" width="${labelW}" height="${labelFontSize + 14}" rx="8"
    fill="${labelColor}" opacity="0.12"/>
  <text x="${labelCenterX}" y="${cy + 6}" text-anchor="middle" font-size="${labelFontSize}" font-weight="bold"
    fill="${labelColor}" font-family="${s.fonts.title}">${escapeXml(label)}</text>`;
    cy += labelFontSize + 35;

    // Items with bullet points
    items.forEach((item, idx) => {
      const lines = wrapText(item, colWidth - 30, itemFontSize, { maxLines: 3 });

      // Bullet point
      const bulletCy = cy - itemFontSize * 0.3;
      svg += `
  <circle cx="${x + bulletR + 2}" cy="${bulletCy}" r="${bulletR}" fill="${labelColor}" opacity="0.5"/>`;

      // Text (indented past bullet)
      lines.forEach((line, li) => {
        svg += `
  <text x="${x + bulletR * 2 + 14}" y="${cy + li * (itemFontSize * 1.5)}" font-size="${itemFontSize}"
    fill="${s.colors.text}" font-family="${s.fonts.body}">${escapeXml(line.text)}</text>`;
      });
      cy += lines.length * (itemFontSize * 1.5) + 24;
    });
  }

  renderColumn(left, leftX, false);
  renderColumn(right, rightX, true);

  // Verdict
  if (verdict) {
    const verdictY = h - padding - 15;
    // Verdict background
    const verdictW = verdict.length * 18 + 60;
    svg += `
  <rect x="${w / 2 - verdictW / 2}" y="${verdictY - 28}" width="${verdictW}" height="42" rx="8"
    fill="${s.colors.primary}" opacity="0.1"/>
  <text x="${w / 2}" y="${verdictY}" text-anchor="middle" font-size="24" font-weight="bold"
    fill="${s.colors.primary}" font-family="${s.fonts.title}">${escapeXml(verdict)}</text>`;
  }

  // Style decorations
  if (s.decorations) {
    svg += s.decorations(w, h, p, 2);
  }

  svg += '\n</svg>';
  return svg;
}

module.exports = { render, defaultWidth: DEFAULT_WIDTH, defaultHeight: DEFAULT_HEIGHT };
