/**
 * Chinese/Latin text layout engine for SVG.
 * Pure JS, zero dependencies. Handles CJK wrapping, mixed-script spacing.
 */

/**
 * Check if a character is CJK (Chinese/Japanese/Korean).
 */
function isCJK(ch) {
  const code = ch.charCodeAt(0);
  return (
    (code >= 0x4E00 && code <= 0x9FFF) ||   // CJK Unified
    (code >= 0x3400 && code <= 0x4DBF) ||   // CJK Extension A
    (code >= 0x3000 && code <= 0x303F) ||   // CJK Symbols
    (code >= 0xFF00 && code <= 0xFFEF) ||   // Fullwidth
    (code >= 0x3040 && code <= 0x309F) ||   // Hiragana
    (code >= 0x30A0 && code <= 0x30FF) ||   // Katakana
    (code >= 0xF900 && code <= 0xFAFF)      // CJK Compat
  );
}

/**
 * Check if char is fullwidth punctuation that shouldn't start a line.
 */
function isNoStartPunct(ch) {
  return '，。！？；：、）】》」』'.includes(ch);
}

/**
 * Check if char is fullwidth punctuation that shouldn't end a line.
 */
function isNoEndPunct(ch) {
  return '（【《「『'.includes(ch);
}

/**
 * Estimate visual width of a single character in em units.
 * CJK = 1em, Latin letters/digits ≈ 0.55em, space = 0.3em, punctuation varies.
 */
function charWidth(ch) {
  if (isCJK(ch)) return 1;
  const code = ch.charCodeAt(0);
  if (ch === ' ') return 0.3;
  if (ch === '\t') return 1.2;
  // Fullwidth chars
  if (code >= 0xFF01 && code <= 0xFF5E) return 1;
  // Narrow Latin
  if ((code >= 0x21 && code <= 0x7E)) {
    // Uppercase wider, lowercase narrower, digits medium
    if (ch >= 'A' && ch <= 'Z') return 0.65;
    if (ch >= 'a' && ch <= 'z') return 0.5;
    if (ch >= '0' && ch <= '9') return 0.55;
    // Punctuation
    if ('.,;:!?'.includes(ch)) return 0.3;
    if ('-–—'.includes(ch)) return 0.5;
    return 0.55;
  }
  return 0.55;
}

/**
 * Estimate pixel width of text at a given font size.
 */
function estimateTextWidth(text, fontSize) {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    width += charWidth(text[i]);
  }
  return width * fontSize;
}

/**
 * Check if spacing is needed between two adjacent characters (CJK↔Latin boundary).
 * Returns spacing in em units (0 or 0.25).
 */
function needsSpacing(prev, next) {
  if (!prev || !next) return 0;
  const prevCJK = isCJK(prev);
  const nextCJK = isCJK(next);
  // CJK→Latin or Latin→CJK boundary
  if (prevCJK !== nextCJK && prev !== ' ' && next !== ' ') {
    return 0.25;
  }
  return 0;
}

/**
 * Wrap text into lines that fit within maxWidth pixels.
 *
 * @param {string} text - Input text
 * @param {number} maxWidth - Maximum line width in pixels
 * @param {number} fontSize - Font size in pixels
 * @param {object} [options]
 * @param {number} [options.lineHeight=1.5] - Line height multiplier
 * @param {number} [options.maxLines=0] - Max lines (0 = unlimited)
 * @param {boolean} [options.ellipsis=true] - Add "..." when truncated
 * @returns {Array<{text: string, width: number}>} Lines with their estimated widths
 */
function wrapText(text, maxWidth, fontSize, options = {}) {
  const { maxLines = 0, ellipsis = true } = options;
  const lines = [];

  // Split by explicit newlines first
  const paragraphs = text.split(/\n/);

  for (const para of paragraphs) {
    if (maxLines > 0 && lines.length >= maxLines) break;

    if (para.trim() === '') {
      lines.push({ text: '', width: 0 });
      continue;
    }

    let currentLine = '';
    let currentWidth = 0;

    for (let i = 0; i < para.length; i++) {
      const ch = para[i];
      const cw = charWidth(ch) * fontSize;
      const spacing = (currentLine.length > 0) ? needsSpacing(currentLine[currentLine.length - 1], ch) * fontSize : 0;

      if (currentWidth + spacing + cw > maxWidth && currentLine.length > 0) {
        // Check no-start punctuation: pull it onto current line
        if (i < para.length && isNoStartPunct(para[i])) {
          currentLine += ch;
          currentWidth += cw;
          // Now break
          if (maxLines > 0 && lines.length >= maxLines - 1) {
            if (i < para.length - 1 && ellipsis) {
              currentLine = currentLine.slice(0, -1) + '...';
            }
            lines.push({ text: currentLine, width: estimateTextWidth(currentLine, fontSize) });
            currentLine = '';
            currentWidth = 0;
            break;
          }
          lines.push({ text: currentLine, width: estimateTextWidth(currentLine, fontSize) });
          currentLine = '';
          currentWidth = 0;
          continue;
        }

        // Check no-end punctuation: don't leave it at end of line, carry it over
        if (currentLine.length > 0 && isNoEndPunct(currentLine[currentLine.length - 1])) {
          const carry = currentLine[currentLine.length - 1];
          currentLine = currentLine.slice(0, -1);
          lines.push({ text: currentLine, width: estimateTextWidth(currentLine, fontSize) });
          currentLine = carry + ch;
          currentWidth = charWidth(carry) * fontSize + cw;
          if (maxLines > 0 && lines.length >= maxLines) break;
          continue;
        }

        // Truncation check
        if (maxLines > 0 && lines.length >= maxLines - 1) {
          if (ellipsis) {
            currentLine += '...';
          }
          lines.push({ text: currentLine, width: estimateTextWidth(currentLine, fontSize) });
          currentLine = '';
          currentWidth = 0;
          break;
        }

        lines.push({ text: currentLine, width: estimateTextWidth(currentLine, fontSize) });
        currentLine = ch;
        currentWidth = cw;
      } else {
        currentLine += ch;
        currentWidth += spacing + cw;
      }
    }

    if (currentLine.length > 0) {
      if (maxLines > 0 && lines.length >= maxLines) {
        // Already at max
      } else {
        lines.push({ text: currentLine, width: estimateTextWidth(currentLine, fontSize) });
      }
    }
  }

  return lines;
}

/**
 * Generate SVG text block with automatic wrapping.
 *
 * @param {string} text - Input text
 * @param {number} x - X position
 * @param {number} y - Y position (baseline of first line)
 * @param {number} maxWidth - Max width in pixels
 * @param {number} fontSize - Font size in pixels
 * @param {object} [attrs={}] - Extra SVG attributes (fill, font-family, etc.)
 * @param {object} [wrapOpts={}] - Options for wrapText
 * @returns {{svg: string, height: number, lines: number}}
 */
function textBlock(text, x, y, maxWidth, fontSize, attrs = {}, wrapOpts = {}) {
  const lineHeight = wrapOpts.lineHeight || 1.5;
  const lines = wrapText(text, maxWidth, fontSize, wrapOpts);

  const attrStr = Object.entries(attrs)
    .map(([k, v]) => `${k}="${escapeAttr(v)}"`)
    .join(' ');

  const lineSpacing = fontSize * lineHeight;
  const svgLines = lines.map((line, i) => {
    const ly = y + i * lineSpacing;
    return `<text x="${x}" y="${ly}" font-size="${fontSize}" ${attrStr}>${escapeXml(line.text)}</text>`;
  });

  return {
    svg: svgLines.join('\n  '),
    height: lines.length * lineSpacing,
    lines: lines.length,
  };
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(val) {
  return String(val).replace(/"/g, '&quot;').replace(/&/g, '&amp;');
}

module.exports = {
  isCJK,
  charWidth,
  estimateTextWidth,
  needsSpacing,
  wrapText,
  textBlock,
  escapeXml,
  escapeAttr,
};
