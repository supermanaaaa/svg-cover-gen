#!/usr/bin/env node

/**
 * SVG to multi-format image converter for blog cover images.
 *
 * Usage:
 *   node convert.js <input.svg> [output]       # single file
 *   node convert.js --dir <folder> [options]    # batch convert all SVGs
 *
 * Options:
 *   --format   png|jpeg|webp|avif  (default: png, or auto-detected from output extension)
 *   --width    Output width         (default: from SVG viewBox, fallback 1200)
 *   --height   Output height        (default: from SVG viewBox, fallback 630)
 *   --density  SVG render density   (default: 150)
 *   --quality  Output quality 1-100 (default: per-format optimal)
 *
 * Examples:
 *   node convert.js cover.svg                       # -> cover.png
 *   node convert.js cover.svg cover.webp            # -> cover.webp (format from ext)
 *   node convert.js cover.svg --format jpeg         # -> cover.jpeg
 *   node convert.js --dir ./articles --format webp  # batch -> webp
 *   node convert.js cover.svg --width 800 --quality 90
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SUPPORTED_FORMATS = ['png', 'jpeg', 'webp', 'avif'];

const DEFAULT_QUALITY = {
  png: undefined,   // lossless, no quality setting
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

// Map common extensions to format names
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
  const svgStr = svgBuffer.toString('utf8', 0, Math.min(svgBuffer.length, 2048));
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
 * Convert a single SVG to the target format.
 */
async function convertOne(svgPath, outputPath, opts) {
  const svg = fs.readFileSync(svgPath);

  // Auto-detect dimensions from viewBox if not explicitly set
  let width = opts.width;
  let height = opts.height;
  if (!opts.widthExplicit && !opts.heightExplicit) {
    const viewBox = parseViewBox(svg);
    if (viewBox) {
      width = viewBox.width;
      height = viewBox.height;
    }
  }

  let pipeline = sharp(svg, { density: opts.density }).resize(width, height);

  const format = opts.format;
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
  }

  await pipeline.toFile(outputPath);

  const stat = fs.statSync(outputPath);
  const kb = (stat.size / 1024).toFixed(0);
  console.log(`  ${path.basename(svgPath)} -> ${path.basename(outputPath)} [${format}] (${kb} KB)`);
}

/**
 * Parse CLI arguments.
 */
function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = {
    width: 1200,
    height: 630,
    density: 150,
    format: null,
    quality: null,
    widthExplicit: false,
    heightExplicit: false,
  };

  // Extract flags (iterate backwards so splicing is safe)
  for (let i = args.length - 1; i >= 0; i--) {
    if (args[i] === '--width' && args[i + 1]) {
      opts.width = +args.splice(i, 2)[1];
      opts.widthExplicit = true;
    } else if (args[i] === '--height' && args[i + 1]) {
      opts.height = +args.splice(i, 2)[1];
      opts.heightExplicit = true;
    } else if (args[i] === '--density' && args[i + 1]) {
      opts.density = +args.splice(i, 2)[1];
    } else if (args[i] === '--format' && args[i + 1]) {
      opts.format = args.splice(i, 2)[1].toLowerCase();
    } else if (args[i] === '--quality' && args[i + 1]) {
      opts.quality = +args.splice(i, 2)[1];
    }
  }

  // Validate format if specified
  if (opts.format && !SUPPORTED_FORMATS.includes(opts.format)) {
    console.error(`Unsupported format: ${opts.format}`);
    console.error(`Supported: ${SUPPORTED_FORMATS.join(', ')}`);
    process.exit(1);
  }

  return { args, opts };
}

async function main() {
  const { args, opts } = parseArgs(process.argv);

  // --dir mode: convert all SVGs in a directory
  const dirIdx = args.indexOf('--dir');
  if (dirIdx !== -1) {
    const dir = args[dirIdx + 1] || '.';
    const format = opts.format || 'png';
    opts.format = format;

    const svgs = fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith('.svg'));
    if (svgs.length === 0) {
      console.log('No SVG files found in ' + dir);
      return;
    }

    console.log(`Converting ${svgs.length} SVG(s) to ${format}...\n`);
    for (const f of svgs) {
      const svgPath = path.join(dir, f);
      const outputPath = path.join(dir, f.replace(/\.svg$/i, FORMAT_EXTENSIONS[format]));
      await convertOne(svgPath, outputPath, opts);
    }
    console.log(`\nDone. ${svgs.length} file(s) converted to ${format}.`);
    return;
  }

  // Single file mode
  const svgPath = args[0];
  if (!svgPath) {
    console.log('SVG Cover Converter — Multi-format output\n');
    console.log('Usage:');
    console.log('  node convert.js <input.svg> [output]');
    console.log('  node convert.js --dir <folder> [options]\n');
    console.log('Options:');
    console.log('  --format   png|jpeg|webp|avif  (default: png)');
    console.log('  --width    Output width         (default: from SVG viewBox)');
    console.log('  --height   Output height        (default: from SVG viewBox)');
    console.log('  --density  SVG render density    (default: 150)');
    console.log('  --quality  Output quality 1-100  (default: per-format optimal)\n');
    console.log('Formats & default quality:');
    console.log('  png   — lossless (no quality setting)');
    console.log('  jpeg  — 85');
    console.log('  webp  — 80');
    console.log('  avif  — 50');
    process.exit(1);
  }

  // Determine output path and format
  let outputPath = args[1];

  if (outputPath) {
    // Auto-detect format from output extension
    if (!opts.format) {
      opts.format = detectFormat(outputPath) || 'png';
    }
  } else {
    // No output path specified — use input name with appropriate extension
    opts.format = opts.format || 'png';
    outputPath = svgPath.replace(/\.svg$/i, FORMAT_EXTENSIONS[opts.format]);
  }

  await convertOne(svgPath, outputPath, opts);
}

main().catch(err => { console.error('Error:', err.message); process.exit(1); });
