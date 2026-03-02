/**
 * Checklist template (1080×1440 default, XHS portrait).
 * Data: { title, items: [{text, icon?, checked?}], footer? }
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

  const { title = '清单', items = [], footer } = data;

  const padding = 60;
  const titleFontSize = 42;
  const itemFontSize = 28;
  const iconR = 20;           // icon circle radius
  const iconCx = padding + iconR + 4;  // icon center x
  const contentLeft = iconCx + iconR + 22;  // text left edge
  const contentWidth = w - contentLeft - padding;
  const itemGap = 28;

  // Title
  const titleLines = wrapText(title, w - padding * 2, titleFontSize, { maxLines: 2 });
  const titleHeight = titleLines.length * (titleFontSize * 1.4);

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
  <defs>${s.defs(p)}</defs>
  ${s.backgroundSvg(w, h, p)}`;

  // Title block
  const titleStartY = padding + titleFontSize;
  titleLines.forEach((line, i) => {
    svg += `
  <text x="${padding}" y="${titleStartY + i * (titleFontSize * 1.4)}" font-size="${titleFontSize}" font-weight="bold"
    fill="${s.colors.text}" font-family="${s.fonts.title}">${escapeXml(line.text)}</text>`;
  });

  // Divider
  const dividerY = titleStartY + titleHeight + 20;
  svg += `
  <line x1="${padding}" y1="${dividerY}" x2="${w - padding}" y2="${dividerY}"
    stroke="${s.colors.border || s.colors.muted}" stroke-width="2" opacity="0.4"/>`;

  // Items
  let itemY = dividerY + 50;
  const maxItemY = h - padding - (footer ? 80 : 20);

  items.forEach((item, idx) => {
    if (itemY > maxItemY) return;

    const lines = wrapText(item.text, contentWidth, itemFontSize, { maxLines: 3 });
    const blockHeight = lines.length * (itemFontSize * 1.5);

    // --- Key fix: align icon center with first line text visual center ---
    // SVG text y = baseline; visual center ≈ baseline - fontSize * 0.35
    // So for text baseline at itemY, visual center at itemY - fontSize * 0.35
    const firstLineCenter = itemY - itemFontSize * 0.35;
    const iconCy = firstLineCenter;

    const icon = item.icon || (item.checked !== false ? '✓' : '○');

    // Item card background (subtle)
    svg += `
  <rect x="${padding - 8}" y="${iconCy - iconR - 10}" width="${w - padding * 2 + 16}" height="${blockHeight + 20}" rx="10"
    fill="${s.colors.surface || s.colors.accentBg || s.colors.background}" opacity="0.3"/>`;

    if (icon === '✓' || (item.checked !== false && icon !== '○')) {
      // Filled check circle
      svg += `
  <circle cx="${iconCx}" cy="${iconCy}" r="${iconR}" fill="${s.colors.primary}" opacity="0.15"/>
  <text x="${iconCx}" y="${iconCy + iconR * 0.38}" text-anchor="middle"
    font-size="${iconR * 1.1}" fill="${s.colors.primary}" font-family="${s.fonts.body}">${escapeXml(icon === '✓' ? '✓' : icon)}</text>`;
    } else {
      // Empty circle
      svg += `
  <circle cx="${iconCx}" cy="${iconCy}" r="${iconR}" fill="none"
    stroke="${s.colors.border || s.colors.muted}" stroke-width="2"/>`;
      if (icon !== '○') {
        svg += `
  <text x="${iconCx}" y="${iconCy + iconR * 0.38}" text-anchor="middle"
    font-size="${iconR * 1.0}" fill="${s.colors.primary}" font-family="${s.fonts.body}">${escapeXml(icon)}</text>`;
      }
    }

    // Item text lines
    lines.forEach((line, li) => {
      svg += `
  <text x="${contentLeft}" y="${itemY + li * (itemFontSize * 1.5)}" font-size="${itemFontSize}"
    fill="${s.colors.text}" font-family="${s.fonts.body}">${escapeXml(line.text)}</text>`;
    });

    itemY += blockHeight + itemGap;
  });

  // Footer
  if (footer) {
    svg += `
  <text x="${w / 2}" y="${h - padding}" text-anchor="middle" font-size="20"
    fill="${s.colors.muted || s.colors.text}" font-family="${s.fonts.body}" opacity="0.7">${escapeXml(footer)}</text>`;
  }

  // Style decorations
  if (s.decorations) {
    svg += s.decorations(w, h, p, 1);
  }

  svg += '\n</svg>';
  return svg;
}

module.exports = { render, defaultWidth: DEFAULT_WIDTH, defaultHeight: DEFAULT_HEIGHT };
