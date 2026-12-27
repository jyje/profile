#!/usr/bin/env node

/**
 * Build-time Responsive WebP Image Optimizer for jyje.online
 *
 * Scans `_site/assets/img/` for JPG/PNG images, generates multi-resolution
 * WebP variants directly inside `_site` (never modifying tracked source files),
 * and wraps matching local `<img>` tags in built HTML files with `<picture>`
 * elements providing `<source type="image/webp" srcset="..." sizes="...">`.
 *
 * Usage:
 *   node scripts/optimize-images.js
 *   SITE_DIR=_site node scripts/optimize-images.js
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SITE_DIR = path.resolve(process.env.SITE_DIR || '_site');
const IMG_ROOT = path.join(SITE_DIR, 'assets', 'img');
const BREAKPOINTS = [384, 640, 960, 1280];
const MAX_WIDTH = 1600;
const WEBP_QUALITY = 82;
const MIN_BYTES = 10 * 1024; // Skip tiny icons/badges under 10KB
const CONCURRENCY = Math.max(1, parseInt(process.env.IMAGE_CONCURRENCY || '4', 10));
const DEFAULT_SIZES = '(max-width: 768px) 100vw, 800px';

const RASTER_EXTS = new Set(['.jpg', '.jpeg', '.png']);
const MANUAL_VARIANT_RE = /@0,[0-9]+x\.(?:jpe?g|png)$/i;

function walkFiles(dir, predicate, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, predicate, results);
    } else if (entry.isFile() && predicate(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

async function processImage(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.size < MIN_BYTES) return null;

  let metadata;
  try {
    metadata = await sharp(filePath).metadata();
  } catch (err) {
    console.warn(`  WARN: skipping unreadable image ${filePath}: ${err.message}`);
    return null;
  }

  if (!metadata.width || !metadata.height) return null;

  const naturalWidth = metadata.width;
  const naturalHeight = metadata.height;
  const cappedMax = Math.min(naturalWidth, MAX_WIDTH);
  const targetWidths = [
    ...BREAKPOINTS.filter((w) => w < cappedMax),
    cappedMax,
  ];
  const uniqueWidths = [...new Set(targetWidths)].sort((a, b) => a - b);

  const ext = path.extname(filePath);
  const baseNoExt = filePath.slice(0, -ext.length);
  const relOrig = '/' + path.relative(SITE_DIR, filePath).split(path.sep).join('/');

  const variants = [];
  for (const width of uniqueWidths) {
    const outPath = `${baseNoExt}-${width}w.webp`;
    await sharp(filePath)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toFile(outPath);

    const relOut = '/' + path.relative(SITE_DIR, outPath).split(path.sep).join('/');
    variants.push({ width, url: relOut, size: fs.statSync(outPath).size });
  }

  return {
    relOrig,
    origSize: stat.size,
    width: naturalWidth,
    height: naturalHeight,
    variants,
  };
}

async function runPool(items, limit, worker) {
  const results = [];
  let index = 0;
  async function next() {
    while (index < items.length) {
      const current = items[index++];
      const res = await worker(current);
      if (res) results.push(res);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, next));
  return results;
}

function getAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = tag.match(re);
  return m ? (m[1] ?? m[2]) : null;
}

function normalizeImagePath(src) {
  if (!src) return null;
  if (/^(?:https?:)?\/\//i.test(src) || src.startsWith('data:')) return null;
  const clean = src.split(/[?#]/)[0];
  const idx = clean.indexOf('/assets/img/');
  if (idx === -1) return null;
  return {
    prefix: clean.slice(0, idx),
    key: clean.slice(idx),
  };
}

function rewriteHtml(html, imageMap) {
  // Split around existing <picture>...</picture> blocks so we never double-wrap
  const parts = html.split(/(<picture\b[\s\S]*?<\/picture>)/gi);
  let replacedCount = 0;

  const rewritten = parts
    .map((part, i) => {
      if (i % 2 === 1) return part; // Existing <picture> block
      return part.replace(/<img\b[^>]*>/gi, (imgTag) => {
        const src = getAttr(imgTag, 'src');
        const normalized = normalizeImagePath(src);
        if (!normalized) return imgTag;

        const entry = imageMap.get(normalized.key);
        if (!entry || entry.variants.length === 0) return imgTag;

        const srcset = entry.variants
          .map((v) => `${normalized.prefix}${v.url} ${v.width}w`)
          .join(', ');

        const existingSizes = getAttr(imgTag, 'sizes');
        const widthAttr = getAttr(imgTag, 'width');
        let sizes = existingSizes;
        if (!sizes) {
          if (widthAttr && /^\d+$/.test(widthAttr)) {
            sizes = `${widthAttr}px`;
          } else {
            sizes = DEFAULT_SIZES;
          }
        }

        let updatedImg = imgTag;
        if (!widthAttr && !getAttr(imgTag, 'height')) {
          updatedImg = updatedImg.replace(
            /\s*\/?>$/,
            ` width="${entry.width}" height="${entry.height}"$&`
          );
        }

        replacedCount++;
        return `<picture><source type="image/webp" srcset="${srcset}" sizes="${sizes}">${updatedImg}</picture>`;
      });
    })
    .join('');

  return { html: rewritten, replacedCount };
}

async function main() {
  if (!fs.existsSync(SITE_DIR)) {
    console.error(`Site directory not found: ${SITE_DIR}. Run "bundle exec jekyll build" first.`);
    process.exit(1);
  }

  const imageFiles = walkFiles(
    IMG_ROOT,
    (f) => RASTER_EXTS.has(path.extname(f).toLowerCase()) && !MANUAL_VARIANT_RE.test(f)
  );

  console.log(`Found ${imageFiles.length} source image(s) in ${IMG_ROOT}`);

  const processed = await runPool(imageFiles, CONCURRENCY, processImage);
  const imageMap = new Map();
  let totalOrigBytes = 0;
  let totalWebpVariants = 0;
  let totalWebpBytes = 0;

  for (const item of processed) {
    imageMap.set(item.relOrig, item);
    totalOrigBytes += item.origSize;
    totalWebpVariants += item.variants.length;
    totalWebpBytes += item.variants.reduce((acc, v) => acc + v.size, 0);
  }

  const htmlFiles = walkFiles(SITE_DIR, (f) => f.endsWith('.html'));
  let updatedFiles = 0;
  let totalImgsWrapped = 0;

  for (const htmlFile of htmlFiles) {
    const original = fs.readFileSync(htmlFile, 'utf8');
    const { html, replacedCount } = rewriteHtml(original, imageMap);
    if (replacedCount > 0) {
      fs.writeFileSync(htmlFile, html, 'utf8');
      updatedFiles++;
      totalImgsWrapped += replacedCount;
    }
  }

  const origMB = (totalOrigBytes / 1024 / 1024).toFixed(2);
  const webpMB = (totalWebpBytes / 1024 / 1024).toFixed(2);
  console.log(
    `Generated ${totalWebpVariants} WebP variant(s) (${webpMB} MB total across all breakpoints from ${origMB} MB originals)`
  );
  console.log(`Wrapped ${totalImgsWrapped} <img> tag(s) in <picture> across ${updatedFiles} HTML file(s).`);
}

main().catch((err) => {
  console.error('Image optimization failed:', err);
  process.exit(1);
});
