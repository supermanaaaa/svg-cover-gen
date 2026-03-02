/**
 * Core SVG-to-image conversion logic.
 * Extracted from convert.js for reuse by render.js and other modules.
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SUPPORTED_FORMATS = ['png', 'jpeg', 'webp', 'avif'];

const DEFAULT_QUALITY = {
  png: undefined,
  jpeg: 85,
  webp: 80,
  avif: 50,
};

const FORMAT_EXTENSIONS = {
  png: '.png',
  jpeg: '.jpeg',
  webp: '.webp',
  avif: '.avif',
};

const EXT_TO_FORMAT = {
  '.png': 'png',
  '.jpg': 'jpeg',
  '.jpeg': 'jpeg',
  '.webp': 'webp',
  '.avif': 'avif',
};

/**
 * Parse viewBox from SVG content to get default dimensions.
 */
function parseViewBox(svgBuffer) {
  const svgStr = (typeof svgBuffer === 'string' ? svgBuffer : svgBuffer.toString('utf8')).slice(0, 2048);
  const match = svgStr.match(/viewBox\s*=\s*["']([^"']+)["']/);
  if (match) {
    const parts = match[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { width: parts[2], height: parts[3] };
    }
  }
  return null;
}

/**
 * Detect format from output file extension.
 */
function detectFormat(outputPath) {
  const ext = path.extname(outputPath).toLowerCase();
  return EXT_TO_FORMAT[ext] || null;
}

/**
 * Resolve output dimensions, preserving aspect ratio when only one is specified.
 */
function resolveDimensions(opts, viewBox) {
  let width = opts.width;
  let height = opts.height;

  if (!opts.widthExplicit && !opts.heightExplicit) {
    if (viewBox) {
      width = viewBox.width;
      height = viewBox.height;
    }
  } else if (opts.widthExplicit && !opts.heightExplicit) {
    const ratio = viewBox ? (viewBox.height / viewBox.width) : (630 / 1200);
    height = Math.round(width * ratio);
  } else if (!opts.widthExplicit && opts.heightExplicit) {
    const ratio = viewBox ? (viewBox.width / viewBox.height) : (1200 / 630);
    width = Math.round(height * ratio);
  }

  return { width, height };
}

/**
 * Convert SVG content (string or Buffer) to the target format.
 * Returns the output file path.
 */
async function convertOne(svgInput, outputPath, opts) {
  let svg;
  if (Buffer.isBuffer(svgInput) || typeof svgInput === 'string') {
    svg = typeof svgInput === 'string' ? Buffer.from(svgInput, 'utf8') : svgInput;
  } else {
    // Treat as file path
    if (!fs.existsSync(svgInput)) {
      throw new Error(`文件不存在: ${svgInput}`);
    }
    svg = fs.readFileSync(svgInput);
  }

  const viewBox = parseViewBox(svg);
  const { width, height } = resolveDimensions(opts, viewBox);

  let pipeline = sharp(svg, { density: opts.density || 150 }).resize(width, height);

  const format = opts.format || 'png';
  const quality = opts.quality || DEFAULT_QUALITY[format];

  switch (format) {
    case 'png':
      pipeline = pipeline.png(quality ? { quality } : {});
      break;
    case 'jpeg':
      pipeline = pipeline.jpeg({ quality, mozjpeg: true });
      break;
    case 'webp':
      pipeline = pipeline.webp({ quality });
      break;
    case 'avif':
      pipeline = pipeline.avif({ quality });
      break;
    default:
      throw new Error(`不支持的格式 "${format}"，可选: ${SUPPORTED_FORMATS.join(', ')}`);
  }

  const outDir = path.dirname(outputPath);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  await pipeline.toFile(outputPath);
  return outputPath;
}

/**
 * Convert SVG to all supported formats.
 * Returns array of output file paths.
 */
async function convertAllFormats(svgInput, outputDir, baseName, opts) {
  const results = [];
  for (const fmt of SUPPORTED_FORMATS) {
    const outputPath = path.join(outputDir, baseName + FORMAT_EXTENSIONS[fmt]);
    await convertOne(svgInput, outputPath, { ...opts, format: fmt });
    results.push(outputPath);
  }
  return results;
}

module.exports = {
  SUPPORTED_FORMATS,
  DEFAULT_QUALITY,
  FORMAT_EXTENSIONS,
  EXT_TO_FORMAT,
  parseViewBox,
  detectFormat,
  resolveDimensions,
  convertOne,
  convertAllFormats,
};
