#!/usr/bin/env node

/**
 * Automated SEO & Accessibility smoke check for jyje.online
 *
 * Serves the built Jekyll `_site` directory (or uses BASE_URL) and validates
 * core SEO metadata and accessibility invariants across key KO/EN pages using
 * Playwright.
 *
 * Usage:
 *   node scripts/check-seo-a11y.js
 *   BASE_URL=http://127.0.0.1:4000 node scripts/check-seo-a11y.js
 *   SITE_DIR=_site node scripts/check-seo-a11y.js
 */

const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const TARGET_PATHS = [
  '/',
  '/en/',
  '/ko/resume',
  '/en/resume',
  '/ko/portfolio',
  '/en/portfolio',
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function startStaticServer(siteDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(siteDir, urlPath === '/' ? 'index.html' : urlPath);

      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
        filePath += '.html';
      }

      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(500);
          res.end('Internal Server Error');
          return;
        }
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
    server.on('error', reject);
  });
}

async function auditPage(browser, baseUrl, pagePath) {
  const page = await browser.newPage();
  const url = `${baseUrl}${pagePath}`;
  const errors = [];
  const warnings = [];

  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const status = response ? response.status() : 0;
    if (status !== 200) {
      errors.push(`Expected HTTP 200, got ${status}`);
      return { pagePath, errors, warnings };
    }

    const checks = await page.evaluate(() => {
      const getMeta = (selector) => {
        const el = document.querySelector(selector);
        return el ? (el.getAttribute('content') || '').trim() : '';
      };

      const title = (document.title || '').trim();
      const lang = (document.documentElement.getAttribute('lang') || '').trim();
      const description = getMeta('meta[name="description"]');
      const viewport = getMeta('meta[name="viewport"]');
      const ogTitle = getMeta('meta[property="og:title"]');
      const ogDescription = getMeta('meta[property="og:description"]');
      const ogImage = getMeta('meta[property="og:image"]');
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
      const hreflangs = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map(
        (el) => el.getAttribute('hreflang')
      );
      const h1Count = document.querySelectorAll('h1').length;
      const imgsMissingAlt = Array.from(document.querySelectorAll('img')).filter(
        (img) => img.getAttribute('alt') === null
      ).length;

      return {
        title,
        lang,
        description,
        viewport,
        ogTitle,
        ogDescription,
        ogImage,
        canonical,
        hreflangs,
        h1Count,
        imgsMissingAlt,
      };
    });

    if (!checks.title) errors.push('Missing or empty <title>');
    if (!checks.lang) errors.push('Missing <html lang="...">');
    if (!checks.description) errors.push('Missing <meta name="description">');
    if (!checks.canonical) errors.push('Missing <link rel="canonical">');
    if (!checks.ogTitle) errors.push('Missing og:title');
    if (!checks.ogDescription) errors.push('Missing og:description');
    if (checks.hreflangs.length === 0) errors.push('Missing hreflang alternate link');
    if (checks.h1Count < 1) errors.push('Missing <h1> heading');
    if (checks.imgsMissingAlt > 0) errors.push(`${checks.imgsMissingAlt} <img> element(s) missing alt attribute`);

    if (!checks.viewport) {
      errors.push('Missing <meta name="viewport">');
    } else if (/user-scalable\s*=\s*no/i.test(checks.viewport) || /maximum-scale\s*=\s*1(\.0)?\b/i.test(checks.viewport)) {
      warnings.push(`Viewport blocks pinch-zoom: "${checks.viewport}"`);
    }
    if (!checks.ogImage) {
      warnings.push('Missing og:image');
    }
  } catch (err) {
    errors.push(`Navigation/audit error: ${err.message}`);
  } finally {
    await page.close();
  }

  return { pagePath, errors, warnings };
}

async function main() {
  const siteDir = path.resolve(process.env.SITE_DIR || '_site');
  let baseUrl = process.env.BASE_URL || null;
  let server = null;

  if (!baseUrl) {
    if (!fs.existsSync(siteDir)) {
      console.error(`Site directory not found: ${siteDir}. Run "bundle exec jekyll build" first.`);
      process.exit(1);
    }
    const started = await startStaticServer(siteDir);
    server = started.server;
    baseUrl = `http://127.0.0.1:${started.port}`;
  }

  let browser = null;
  let totalErrors = 0;

  try {
    browser = await chromium.launch({ headless: true });
    for (const pagePath of TARGET_PATHS) {
      const result = await auditPage(browser, baseUrl, pagePath);
      const statusIcon = result.errors.length === 0 ? 'PASS' : 'FAIL';
      console.log(`[${statusIcon}] ${result.pagePath}`);
      result.warnings.forEach((w) => console.log(`  WARN: ${w}`));
      result.errors.forEach((e) => console.error(`  ERR:  ${e}`));
      totalErrors += result.errors.length;
    }
  } finally {
    if (browser) await browser.close();
    if (server) server.close();
  }

  if (totalErrors > 0) {
    console.error(`\nSEO/a11y check failed with ${totalErrors} error(s).`);
    process.exit(1);
  }
  console.log('\nAll SEO/a11y checks passed.');
}

main();
