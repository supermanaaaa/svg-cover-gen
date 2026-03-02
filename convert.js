#!/usr/bin/env node

/**
 * Content to Image — SVG to multi-format image converter.
 * Thin CLI shell over lib/converter.js. Fully backward-compatible.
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
 *   --watermark   <text>              Add text watermark (corner)
 *   --watermark-bar <text>            Add brand bar at bottom
 *   --watermark-position              tl|tr|bl|br (default: br)
 *
 * Examples:
 *   node convert.js cover.svg                          # -> cover.png
 *   node convert.js cover.svg cover.webp               # -> cover.webp (format from ext)
 *   node convert.js cover.svg --format jpeg            # -> cover.jpeg
 *   node convert.js cover.svg --all-formats            # -> cover.png + .jpeg + .webp + .avif
 *   node convert.js cover.svg --output-dir ./dist      # -> ./dist/cover.png
 *   node convert.js cover.svg --width 800              # height auto-calculated to keep ratio
 *   node convert.js cover.svg --watermark "OpenClaw"   # -> cover.png with watermark
 *   node convert.js --dir ./articles --format webp     # batch -> webp
 */

const fs = require('fs');
const path = require('path');
const {
  SUPPORTED_FORMATS,
  FORMAT_EXTENSIONS,
  convertOne,
  convertAllFormats,
  detectFormat,
} = require('./lib/converter');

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
    watermark: null,
    watermarkBar: null,
    watermarkPosition: 'br',
  };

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
    } else if (args[i] === '--watermark' && args[i + 1]) {
      opts.watermark = args.splice(i, 2)[1];
    } else if (args[i] === '--watermark-bar' && args[i + 1]) {
      opts.watermarkBar = args.splice(i, 2)[1];
    } else if (args[i] === '--watermark-position' && args[i + 1]) {
      opts.watermarkPosition = args.splice(i, 2)[1];
    }
  }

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
  console.log('  --format             png|jpeg|webp|avif  (default: png)');
  console.log('  --all-formats                            Output all 4 formats');
  console.log('  --output-dir  <dir>                      Output directory');
  console.log('  --width              Output width         (default: from SVG viewBox)');
  console.log('  --height             Output height        (default: from SVG viewBox)');
  console.log('  --density            SVG render density    (default: 150)');
  console.log('  --quality            Output quality 1-100  (default: per-format optimal)');
  console.log('  --watermark <text>   Corner watermark');
  console.log('  --watermark-bar <text> Brand bar at bottom');
  console.log('  --watermark-position tl|tr|bl|br          (default: br)');
}

/**
 * Read SVG, optionally inject watermark, return content.
 */
function readAndWatermark(svgPath, opts) {
  let svg = fs.readFileSync(svgPath, 'utf8');
  if (opts.watermark || opts.watermarkBar) {
    const { injectWatermark } = require('./lib/watermark');
    svg = injectWatermark(svg, {
      text: opts.watermark,
      bar: opts.watermarkBar,
      position: opts.watermarkPosition,
    });
  }
  return svg;
}

async function main() {
  const { args, opts } = parseArgs(process.argv);

  // --dir mode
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
      console.log(`Converting ${svgs.length} SVG(s) to all formats...\n`);
      for (const f of svgs) {
        const svgPath = path.join(dir, f);
        const svg = readAndWatermark(svgPath, opts);
        const baseName = path.basename(f, '.svg');
        const results = await convertAllFormats(svg, outDir, baseName, opts);
        results.forEach(r => {
          const kb = (fs.statSync(r).size / 1024).toFixed(0);
          console.log(`  ${f} -> ${path.basename(r)} (${kb} KB)`);
        });
      }
      console.log(`\nDone. ${svgs.length} × 4 formats generated.`);
    } else {
      const format = opts.format || 'png';
      opts.format = format;
      console.log(`Converting ${svgs.length} SVG(s) to ${format}...\n`);
      for (const f of svgs) {
        const svgPath = path.join(dir, f);
        const svg = readAndWatermark(svgPath, opts);
        const outputPath = path.join(outDir, f.replace(/\.svg$/i, FORMAT_EXTENSIONS[format]));
        await convertOne(svg, outputPath, opts);
        const kb = (fs.statSync(outputPath).size / 1024).toFixed(0);
        console.log(`  ${f} -> ${path.basename(outputPath)} [${format}] (${kb} KB)`);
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

  if (!fs.existsSync(svgPath)) {
    console.error(`Error: 文件不存在: ${svgPath}`);
    process.exit(1);
  }

  const svg = readAndWatermark(svgPath, opts);

  // --all-formats
  if (opts.allFormats) {
    const baseName = path.basename(svgPath, '.svg');
    const outDir = opts.outputDir || path.dirname(svgPath);
    console.log(`Converting to all formats...\n`);
    const results = await convertAllFormats(svg, outDir, baseName, opts);
    results.forEach(r => {
      const kb = (fs.statSync(r).size / 1024).toFixed(0);
      console.log(`  ${path.basename(svgPath)} -> ${path.basename(r)} (${kb} KB)`);
    });
    console.log(`\nDone. 4 formats generated.`);
    return;
  }

  // Determine output path and format
  let outputPath = args[1];

  if (outputPath) {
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

  await convertOne(svg, outputPath, opts);
  const kb = (fs.statSync(outputPath).size / 1024).toFixed(0);
  console.log(`  ${path.basename(svgPath)} -> ${path.basename(outputPath)} [${opts.format}] (${kb} KB)`);
}

main().catch(err => { console.error('Error:', err.message); process.exit(1); });
