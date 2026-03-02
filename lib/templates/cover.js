/**
 * Blog cover template (1200×630 default).
 * Data: { title, subtitle?, tags?, elements?: [{icon, label}] }
 */

const { getStyle } = require('../styles');
const { wrapText, escapeXml } = require('../text-layout');

const DEFAULT_WIDTH = 1200;
const DEFAULT_HEIGHT = 630;

/**
 * @param {object} data
 * @param {string|object} style - Style name or style object
 * @param {object} [options]
 * @param {number} [options.width=1200]
 * @param {number} [options.height=630]
 * @param {string} [options.idPrefix='']
 * @returns {string} SVG string
 */
function render(data, style, options = {}) {
  const s = typeof style === 'string' ? getStyle(style) : style;
  const w = options.width || DEFAULT_WIDTH;
  const h = options.height || DEFAULT_HEIGHT;
  const p = options.idPrefix || '';

  const { title = 'Untitled', subtitle, tags = [], elements = [] } = data;

  // Layout zones
  const padding = 60;
  const titleY = h * 0.38;
  const titleFontSize = 42;
  const subtitleFontSize = 22;
  const tagFontSize = 14;

  // Wrap title
  const titleLines = wrapText(title, w - padding * 2, titleFontSize, { maxLines: 3 });

  // Build SVG
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
  <defs>${s.defs(p)}</defs>
  ${s.backgroundSvg(w, h, p)}`;

  // Title
  titleLines.forEach((line, i) => {
    const ly = titleY + i * (titleFontSize * 1.4);
    svg += `
  <text x="${padding}" y="${ly}" font-size="${titleFontSize}" font-weight="bold"
    fill="${s.colors.text}" font-family="${s.fonts.title}">${escapeXml(line.text)}</text>`;
  });

  // Subtitle
  if (subtitle) {
    const subtitleY = titleY + titleLines.length * (titleFontSize * 1.4) + 20;
    const subLines = wrapText(subtitle, w - padding * 2, subtitleFontSize, { maxLines: 2 });
    subLines.forEach((line, i) => {
      const ly = subtitleY + i * (subtitleFontSize * 1.5);
      svg += `
  <text x="${padding}" y="${ly}" font-size="${subtitleFontSize}"
    fill="${s.colors.muted || s.colors.text}" font-family="${s.fonts.body}">${escapeXml(line.text)}</text>`;
    });
  }

  // Tags (bottom left)
  if (tags.length > 0) {
    let tagX = padding;
    const tagY = h - padding;
    tags.forEach((tag) => {
      const tw = tag.length * tagFontSize * 0.65 + 24;
      svg += `
  <rect x="${tagX}" y="${tagY - tagFontSize - 4}" width="${tw}" height="${tagFontSize + 10}" rx="4"
    fill="${s.colors.accentBg || s.colors.accent}" opacity="0.8"/>
  <text x="${tagX + 12}" y="${tagY}" font-size="${tagFontSize}"
    fill="${s.colors.accent || s.colors.primary}" font-family="${s.fonts.body}">${escapeXml(tag)}</text>`;
      tagX += tw + 10;
    });
  }

  // Elements (right side, stacked icons with labels)
  if (elements.length > 0) {
    const elX = w - padding - 160;
    const elStartY = h * 0.25;
    const elSpacing = 70;
    elements.forEach((el, i) => {
      const ey = elStartY + i * elSpacing;
      // Simple circle icon
      svg += `
  <circle cx="${elX + 25}" cy="${ey}" r="22" fill="${s.colors.accentBg || s.colors.accent}" opacity="0.3"/>
  <text x="${elX + 25}" y="${ey + 6}" text-anchor="middle" font-size="18"
    fill="${s.colors.primary}" font-family="${s.fonts.body}">${escapeXml(el.icon || '●')}</text>`;
      if (el.label) {
        svg += `
  <text x="${elX + 60}" y="${ey + 6}" font-size="16"
    fill="${s.colors.text}" font-family="${s.fonts.body}">${escapeXml(el.label)}</text>`;
      }
    });
  }

  // Decorative line
  svg += `
  <line x1="${padding}" y1="${h - padding - 40}" x2="${w * 0.4}" y2="${h - padding - 40}"
    stroke="${s.colors.primary}" stroke-width="3" opacity="0.6"/>`;

  // Style decorations
  if (s.decorations) {
    svg += s.decorations(w, h, p, 0);
  }

  svg += '\n</svg>';
  return svg;
}

module.exports = { render, defaultWidth: DEFAULT_WIDTH, defaultHeight: DEFAULT_HEIGHT };
