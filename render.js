#!/usr/bin/env node

/**
 * Content to Image — Template renderer CLI.
 * Generates images from structured data using templates and styles.
 *
 * Usage:
 *   node render.js --template <name> --style <name> --data '<json>' [options]
 *   node render.js --template <name> --style <name> --data-file <path> [options]
 *   node render.js --carousel <json-file> [options]
 *
 * Options:
 *   --template     cover|checklist|comparison|steps|quote|knowledge
 *   --style        sketch|flat|gradient|dark|minimal|blueprint
 *   --data         Inline JSON data string
 *   --data-file    Path to JSON data file
 *   --output       Output file path (default: <template>.<format>)
 *   --output-dir   Output directory (default: current dir)
 *   --format       png|jpeg|webp|avif|svg (default: png)
 *   --all-formats  Output all 4 raster formats + svg
 *   --width        Override width
 *   --height       Override height
 *   --density      SVG render density (default: 150)
 *   --watermark    Corner watermark text
 *   --watermark-bar Brand bar text
 *   --carousel     Path to carousel JSON file
 *   --list-templates  List available templates
 *   --list-styles     List available styles
 *
 * Examples:
 *   node render.js --template checklist --style dark --data '{"title":"5个必装工具","items":[{"text":"Node.js"},{"text":"sharp"}]}' --format png
 *   node render.js --template cover --style sketch --data-file examples/blog-cover.json --output cover.png
 *   node render.js --carousel examples/xhs-carousel.json --format png --output-dir ./slides/
 */

const fs = require('fs');
const path = require('path');
const { getTemplate, listTemplates, templateInfo } = require('./lib/templates');
const { getStyle, listStyles } = require('./lib/styles');
const { convertOne, convertAllFormats, SUPPORTED_FORMATS, FORMAT_EXTENSIONS } = require('./lib/converter');
const { injectWatermark } = require('./lib/watermark');
const { generateCarouselSvgs } = require('./lib/carousel');

function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = {
    template: null,
    style: 'dark',
    data: null,
    dataFile: null,
    output: null,
    outputDir: '.',
    format: 'png',
    allFormats: false,
    width: null,
    height: null,
    density: 150,
    watermark: null,
    watermarkBar: null,
    carousel: null,
    listTemplatesFlag: false,
    listStylesFlag: false,
  };

  for (let i = args.length - 1; i >= 0; i--) {
    switch (args[i]) {
      case '--template':
        opts.template = args.splice(i, 2)[1]; break;
      case '--style':
        opts.style = args.splice(i, 2)[1]; break;
      case '--data':
        opts.data = args.splice(i, 2)[1]; break;
      case '--data-file':
        opts.dataFile = args.splice(i, 2)[1]; break;
      case '--output':
        opts.output = args.splice(i, 2)[1]; break;
      case '--output-dir':
        opts.outputDir = args.splice(i, 2)[1]; break;
      case '--format':
        opts.format = args.splice(i, 2)[1].toLowerCase(); break;
      case '--all-formats':
        opts.allFormats = true; args.splice(i, 1); break;
      case '--width':
        opts.width = +args.splice(i, 2)[1]; break;
      case '--height':
        opts.height = +args.splice(i, 2)[1]; break;
      case '--density':
        opts.density = +args.splice(i, 2)[1]; break;
      case '--watermark':
        opts.watermark = args.splice(i, 2)[1]; break;
      case '--watermark-bar':
        opts.watermarkBar = args.splice(i, 2)[1]; break;
      case '--carousel':
        opts.carousel = args.splice(i, 2)[1]; break;
      case '--list-templates':
        opts.listTemplatesFlag = true; args.splice(i, 1); break;
      case '--list-styles':
        opts.listStylesFlag = true; args.splice(i, 1); break;
    }
  }

  return opts;
}

function printHelp() {
  console.log('Content to Image — Template Renderer\n');
  console.log('Usage:');
  console.log('  node render.js --template <name> --style <name> --data \'<json>\' [options]');
  console.log('  node render.js --carousel <json-file> [options]\n');
  console.log('Templates: ' + listTemplates().join(', '));
  console.log('Styles:    ' + listStyles().join(', '));
  console.log('\nOptions:');
  console.log('  --template       Template name');
  console.log('  --style          Style name (default: dark)');
  console.log('  --data           Inline JSON data');
  console.log('  --data-file      Path to JSON data file');
  console.log('  --output         Output file path');
  console.log('  --output-dir     Output directory (default: .)');
  console.log('  --format         png|jpeg|webp|avif|svg (default: png)');
  console.log('  --all-formats    Output all formats');
  console.log('  --width/--height Override dimensions');
  console.log('  --density        SVG render density (default: 150)');
  console.log('  --watermark      Corner watermark text');
  console.log('  --watermark-bar  Brand bar text');
  console.log('  --carousel       Carousel JSON file');
  console.log('  --list-templates List available templates');
  console.log('  --list-styles    List available styles');
}

/**
 * Render a single template to SVG string.
 */
function renderSvg(opts, data) {
  const template = getTemplate(opts.template);
  const style = getStyle(opts.style);

  const renderOpts = {};
  if (opts.width) renderOpts.width = opts.width;
  if (opts.height) renderOpts.height = opts.height;

  let svg = template.render(data, style, renderOpts);

  if (opts.watermark || opts.watermarkBar) {
    svg = injectWatermark(svg, {
      text: opts.watermark,
      bar: opts.watermarkBar,
    });
  }

  return svg;
}

/**
 * Save SVG and optionally convert to raster formats.
 */
async function saveSvg(svg, baseName, opts) {
  const outDir = opts.outputDir;
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Always save SVG source
  const svgPath = path.join(outDir, baseName + '.svg');
  fs.writeFileSync(svgPath, svg, 'utf8');
  console.log(`  -> ${path.basename(svgPath)} (SVG source)`);

  if (opts.format === 'svg' && !opts.allFormats) {
    return;
  }

  const convertOpts = { density: opts.density };
  if (opts.width) { convertOpts.width = opts.width; convertOpts.widthExplicit = true; }
  if (opts.height) { convertOpts.height = opts.height; convertOpts.heightExplicit = true; }

  if (opts.allFormats) {
    const results = await convertAllFormats(svg, outDir, baseName, convertOpts);
    results.forEach(r => {
      const kb = (fs.statSync(r).size / 1024).toFixed(0);
      console.log(`  -> ${path.basename(r)} (${kb} KB)`);
    });
  } else {
    const format = opts.format || 'png';
    const outputPath = opts.output || path.join(outDir, baseName + FORMAT_EXTENSIONS[format]);
    await convertOne(svg, outputPath, { ...convertOpts, format });
    const kb = (fs.statSync(outputPath).size / 1024).toFixed(0);
    console.log(`  -> ${path.basename(outputPath)} [${format}] (${kb} KB)`);
  }
}

async function main() {
  const opts = parseArgs(process.argv);

  // List commands
  if (opts.listTemplatesFlag) {
    console.log('Available templates:\n');
    templateInfo().forEach(t => {
      console.log(`  ${t.name.padEnd(12)} ${t.defaultWidth}×${t.defaultHeight}`);
    });
    return;
  }
  if (opts.listStylesFlag) {
    console.log('Available styles:\n');
    const { styles } = require('./lib/styles');
    for (const [key, s] of Object.entries(styles)) {
      console.log(`  ${key.padEnd(12)} ${s.nameCN} — ${s.description}`);
    }
    return;
  }

  // Carousel mode
  if (opts.carousel) {
    if (!fs.existsSync(opts.carousel)) {
      console.error(`Error: 文件不存在: ${opts.carousel}`);
      process.exit(1);
    }
    const carouselData = JSON.parse(fs.readFileSync(opts.carousel, 'utf8'));
    const carouselOpts = {};
    if (opts.width) carouselOpts.width = opts.width;
    if (opts.height) carouselOpts.height = opts.height;

    const slides = generateCarouselSvgs(carouselData, carouselOpts);
    console.log(`Generating ${slides.length}-slide carousel (style: ${carouselData.style || 'dark'})...\n`);

    for (const slide of slides) {
      await saveSvg(slide.svg, slide.filename, opts);
    }
    console.log(`\nDone. ${slides.length} slides generated.`);
    return;
  }

  // Single template mode
  if (!opts.template) {
    printHelp();
    process.exit(1);
  }

  // Load data
  let data;
  if (opts.dataFile) {
    if (!fs.existsSync(opts.dataFile)) {
      console.error(`Error: 文件不存在: ${opts.dataFile}`);
      process.exit(1);
    }
    data = JSON.parse(fs.readFileSync(opts.dataFile, 'utf8'));
  } else if (opts.data) {
    data = JSON.parse(opts.data);
  } else {
    console.error('Error: 需要 --data 或 --data-file 参数');
    process.exit(1);
  }

  console.log(`Rendering: ${opts.template} × ${opts.style}\n`);
  const svg = renderSvg(opts, data);
  const baseName = opts.output
    ? path.basename(opts.output, path.extname(opts.output))
    : opts.template;

  await saveSvg(svg, baseName, opts);
  console.log('\nDone.');
}

main().catch(err => { console.error('Error:', err.message); process.exit(1); });
