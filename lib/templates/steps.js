/**
 * Steps / tutorial template (1080×1440 default, XHS portrait).
 * Data: { title, steps: [{number?, title, desc?}] }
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

  const { title = '步骤', steps = [] } = data;

  const padding = 60;
  const titleFontSize = 40;
  const stepNumSize = 32;
  const stepTitleSize = 26;
  const stepDescSize = 20;
  const circleR = 28;
  const lineX = padding + circleR;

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
  curY += titleLines.length * (titleFontSize * 1.4) + 30;

  // Steps
  const contentLeft = padding + circleR * 2 + 24;
  const contentWidth = w - contentLeft - padding;
  const maxY = h - padding;

  steps.forEach((step, idx) => {
    if (curY > maxY - 60) return;

    const num = step.number || (idx + 1);
    const isLast = idx === steps.length - 1;

    // Connecting line to next step
    const stepTitleLines = wrapText(step.title || '', contentWidth, stepTitleSize, { maxLines: 2 });
    const stepDescLines = step.desc ? wrapText(step.desc, contentWidth, stepDescSize, { maxLines: 3 }) : [];
    const blockHeight = stepTitleLines.length * (stepTitleSize * 1.4) +
      (stepDescLines.length > 0 ? stepDescLines.length * (stepDescSize * 1.4) + 8 : 0);

    if (!isLast) {
      svg += `
  <line x1="${lineX}" y1="${curY + circleR + 4}" x2="${lineX}" y2="${curY + blockHeight + 30}"
    stroke="${s.colors.primary}" stroke-width="2" opacity="0.3" stroke-dasharray="6,4"/>`;
    }

    // Number circle
    svg += `
  <circle cx="${lineX}" cy="${curY}" r="${circleR}" fill="${s.colors.primary}" opacity="0.15"/>
  <text x="${lineX}" y="${curY + stepNumSize * 0.35}" text-anchor="middle" font-size="${stepNumSize}" font-weight="bold"
    fill="${s.colors.primary}" font-family="${s.fonts.title}">${num}</text>`;

    // Step title
    let textY = curY - stepTitleSize * 0.1;
    stepTitleLines.forEach((line, li) => {
      svg += `
  <text x="${contentLeft}" y="${textY + li * (stepTitleSize * 1.4)}" font-size="${stepTitleSize}" font-weight="bold"
    fill="${s.colors.text}" font-family="${s.fonts.body}">${escapeXml(line.text)}</text>`;
    });
    textY += stepTitleLines.length * (stepTitleSize * 1.4);

    // Step description
    if (stepDescLines.length > 0) {
      textY += 8;
      stepDescLines.forEach((line, li) => {
        svg += `
  <text x="${contentLeft}" y="${textY + li * (stepDescSize * 1.4)}" font-size="${stepDescSize}"
    fill="${s.colors.muted || s.colors.text}" font-family="${s.fonts.body}" opacity="0.8">${escapeXml(line.text)}</text>`;
      });
      textY += stepDescLines.length * (stepDescSize * 1.4);
    }

    curY += blockHeight + 40;
  });

  // Style decorations
  if (s.decorations) {
    svg += s.decorations(w, h, p, 3);
  }

  svg += '\n</svg>';
  return svg;
}

module.exports = { render, defaultWidth: DEFAULT_WIDTH, defaultHeight: DEFAULT_HEIGHT };
