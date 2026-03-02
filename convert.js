#!/usr/bin/env node

/**
 * Content to Image — SVG to multi-format image converter.
 *
 * Usage:
 *   node convert.js <input.svg> [output]       # single file
 *   node convert.js --dir <folder> [options]    # batch convert all SVGs
 *
 * Options:
 *   --format      png|jpeg|webp|avif  (default: png, or auto-detected from output extension)
 *   --all-formats                     Output all 4 formats at once
 *   --output-dir  <dir>               Output directory (default: same as input)
 *   --width       Output width        (default: from SVG viewBox, fallback 1200)
 *   --height      Output height       (default: from SVG viewBox, fallback 630)
 *   --density     SVG render density  (default: 150)
 *   --quality     Output quality 1-100 (default: per-format optimal)
 *
 * Examples:
 *   node convert.js cover.svg                          # -> cover.png
 *   node convert.js cover.svg cover.webp               # -> cover.webp (format from ext)
 *   node convert.js cover.svg --format jpeg            # -> cover.jpeg
 *   node convert.js cover.svg --all-formats            # -> cover.png + .jpeg + .webp + .avif
 *   node convert.js cover.svg --output-dir ./dist      # -> ./dist/cover.png
 *   node convert.js cover.svg --width 800              # height auto-calculated to keep ratio
 *   node convert.js --dir ./articles --format webp     # batch -> webp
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
 * Resolve output dimensions, preserving aspect ratio when only one is specified.
 */
function resolveDimensions(opts, viewBox) {
  let width = opts.width;
  let height = opts.height;

  if (!opts.widthExplicit && !opts.heightExplicit) {
    // Neither specified — use viewBox or defaults
    if (viewBox) {
      width = viewBox.width;
      height = viewBox.height;
    }
  } else if (opts.widthExplicit && !opts.heightExplicit) {
    // Only width specified — calculate height from aspect ratio
    const ratio = viewBox ? (viewBox.height / viewBox.width) : (630 / 1200);
    height = Math.round(width * ratio);
  } else if (!opts.widthExplicit && opts.heightExplicit) {
    // Only height specified — calculate width from aspect ratio
    const ratio = viewBox ? (viewBox.width / viewBox.height) : (1200 / 630);
    width = Math.round(height * ratio);
  }
  // Both explicit — use as-is

  return { width, height };
}

/**
 * Convert a single SVG to the target format.
 */
async function convertOne(svgPath, outputPath, opts) {
  if (!fs.existsSync(svgPath)) {
    console.error(`Error: 文件不存在: ${svgPath}`);
    process.exit(1);
  }

  const svg = fs.readFileSync(svgPath);
  const viewBox = parseViewBox(svg);
  const { width, height } = resolveDimensions(opts, viewBox);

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
    default:
      console.error(`Error: 不支持的格式 "${format}"，可选: ${SUPPORTED_FORMATS.join(', ')}`);
      process.exit(1);
  }

  // Ensure output directory exists
  const outDir = path.dirname(outputPath);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  await pipeline.toFile(outputPath);

  const stat = fs.statSync(outputPath);
  const kb = (stat.size / 1024).toFixed(0);
  console.log(`  ${path.basename(svgPath)} -> ${path.basename(outputPath)} [${format}] (${kb} KB)`);
}

/**
 * Convert a single SVG to all supported formats.
 */
async function convertAllFormats(svgPath, outputDir, opts) {
  if (!fs.existsSync(svgPath)) {
    console.error(`Error: 文件不存在: ${svgPath}`);
    process.exit(1);
  }

  const baseName = path.basename(svgPath, '.svg');
  const dir = outputDir || path.dirname(svgPath);

  console.log(`Converting to all formats...\n`);
  for (const fmt of SUPPORTED_FORMATS) {
    const outputPath = path.join(dir, baseName + FORMAT_EXTENSIONS[fmt]);
    await convertOne(svgPath, outputPath, { ...opts, format: fmt });
  }
  console.log(`\nDone. 4 formats generated.`);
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
    allFormats: false,
    outputDir: null,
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
    } else if (args[i] === '--all-formats') {
      opts.allFormats = true;
      args.splice(i, 1);
    } else if (args[i] === '--output-dir' && args[i + 1]) {
      opts.outputDir = args.splice(i, 2)[1];
    }
  }

  // Validate format if specified
  if (opts.format && !SUPPORTED_FORMATS.includes(opts.format)) {
    console.error(`Error: 不支持的格式 "${opts.format}"，可选: ${SUPPORTED_FORMATS.join(', ')}`);
    process.exit(1);
  }

  return { args, opts };
}

function printHelp() {
  console.log('Content to Image — SVG multi-format converter\n');
  console.log('Usage:');
  console.log('  node convert.js <input.svg> [output]');
  console.log('  node convert.js --dir <folder> [options]\n');
  console.log('Options:');
  console.log('  --format      png|jpeg|webp|avif  (default: png)');
  console.log('  --all-formats                     Output all 4 formats at once');
  console.log('  --output-dir  <dir>               Output directory');
  console.log('  --width       Output width         (default: from SVG viewBox)');
  console.log('  --height      Output height        (default: from SVG viewBox)');
  console.log('  --density     SVG render density    (default: 150)');
  console.log('  --quality     Output quality 1-100  (default: per-format optimal)\n');
  console.log('Formats & default quality:');
  console.log('  png   — lossless (no quality setting)');
  console.log('  jpeg  — 85');
  console.log('  webp  — 80');
  console.log('  avif  — 50');
}

async function main() {
  const { args, opts } = parseArgs(process.argv);

  // --dir mode: convert all SVGs in a directory
  const dirIdx = args.indexOf('--dir');
  if (dirIdx !== -1) {
    const dir = args[dirIdx + 1] || '.';

    if (!fs.existsSync(dir)) {
      console.error(`Error: 目录不存在: ${dir}`);
      process.exit(1);
    }

    const svgs = fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith('.svg'));
    if (svgs.length === 0) {
      console.log('No SVG files found in ' + dir);
      return;
    }

    const outDir = opts.outputDir || dir;

    if (opts.allFormats) {
      // Batch --all-formats
      console.log(`Converting ${svgs.length} SVG(s) to all formats...\n`);
      for (const f of svgs) {
        const svgPath = path.join(dir, f);
        await convertAllFormats(svgPath, outDir, opts);
      }
    } else {
      const format = opts.format || 'png';
      opts.format = format;
      console.log(`Converting ${svgs.length} SVG(s) to ${format}...\n`);
      for (const f of svgs) {
        const svgPath = path.join(dir, f);
        const outputPath = path.join(outDir, f.replace(/\.svg$/i, FORMAT_EXTENSIONS[format]));
        await convertOne(svgPath, outputPath, opts);
      }
      console.log(`\nDone. ${svgs.length} file(s) converted to ${format}.`);
    }
    return;
  }

  // Single file mode
  const svgPath = args[0];
  if (!svgPath) {
    printHelp();
    process.exit(1);
  }

  // --all-formats mode
  if (opts.allFormats) {
    await convertAllFormats(svgPath, opts.outputDir, opts);
    return;
  }

  // Determine output path and format
  let outputPath = args[1];

  if (outputPath) {
    // If --output-dir is also set, use it as the directory
    if (opts.outputDir) {
      outputPath = path.join(opts.outputDir, path.basename(outputPath));
    }
    if (!opts.format) {
      opts.format = detectFormat(outputPath) || 'png';
    }
  } else {
    opts.format = opts.format || 'png';
    const baseName = path.basename(svgPath, '.svg') + FORMAT_EXTENSIONS[opts.format];
    const dir = opts.outputDir || path.dirname(svgPath);
    outputPath = path.join(dir, baseName);
  }

  await convertOne(svgPath, outputPath, opts);
}

main().catch(err => { console.error('Error:', err.message); process.exit(1); });
