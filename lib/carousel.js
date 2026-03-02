/**
 * Carousel orchestrator for multi-slide image generation.
 * Generates a sequence of slides with unified style, each using idPrefix to avoid SVG ID conflicts.
 *
 * Input format:
 * {
 *   "style": "dark",
 *   "watermark": "OpenClaw",        // optional
 *   "watermarkBar": "关注我",        // optional
 *   "slides": [
 *     { "type": "cover", "data": { ... } },
 *     { "type": "checklist", "data": { ... } },
 *     ...
 *   ]
 * }
 */

const { getTemplate } = require('./templates');
const { getStyle } = require('./styles');
const { injectWatermark } = require('./watermark');

/**
 * Generate SVG strings for all slides in a carousel.
 *
 * @param {object} carouselData - Carousel config with slides array
 * @param {object} [options] - Override width/height
 * @returns {Array<{svg: string, filename: string, type: string}>}
 */
function generateCarouselSvgs(carouselData, options = {}) {
  const styleName = carouselData.style || 'dark';
  const style = getStyle(styleName);
  const slides = carouselData.slides || [];

  if (slides.length === 0) {
    throw new Error('轮播图至少需要 1 个 slide');
  }

  const results = [];

  slides.forEach((slide, idx) => {
    const template = getTemplate(slide.type);
    const idPrefix = `s${idx}-`;

    const slideOpts = {
      width: options.width || slide.width || template.defaultWidth,
      height: options.height || slide.height || template.defaultHeight,
      idPrefix,
    };

    let svg = template.render(slide.data || {}, style, slideOpts);

    // Inject watermark if specified
    if (carouselData.watermark || carouselData.watermarkBar) {
      svg = injectWatermark(svg, {
        text: carouselData.watermark,
        bar: carouselData.watermarkBar,
      });
    }

    const num = String(idx + 1).padStart(2, '0');
    results.push({
      svg,
      filename: `${num}-${slide.type}`,
      type: slide.type,
    });
  });

  return results;
}

module.exports = { generateCarouselSvgs };
