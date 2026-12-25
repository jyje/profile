#!/usr/bin/env node

/**
 * PDF Generation Script for jyje.online Portfolio
 * 
 * This script generates PDF files from the Jekyll-built resume and portfolio pages
 * using Playwright for high-quality rendering with proper Korean font support.
 * 
 * Configuration is loaded from pdf-config.yml at the project root.
 * 
 * Usage:
 *   node scripts/generate-pdf.js [--config=pdf-config.yml] [--output-dir=assets]
 * 
 * Environment Variables:
 *   SITE_DIR       - Jekyll build directory (default: _site)
 *   PDF_OUTPUT_DIR - PDF output directory (default: assets, CI: _site/assets)
 *   PDF_CONFIG     - Path to config file (default: pdf-config.yml)
 *   PORT           - Local server port (default: from config or 8080)
 *   BASE_URL       - Base URL for pages (default: starts local server)
 * 
 * Requirements:
 *   - Playwright installed with Chromium browser
 *   - Jekyll site built in _site directory (or specified directory)
 *   - pdf-config.yml configuration file
 * 
 * Examples:
 *   # Local development
 *   npm run generate-pdf
 * 
 *   # CI environment (output to _site/assets)
 *   PDF_OUTPUT_DIR=_site/assets npm run generate-pdf
 */

const { chromium } = require('playwright');
const yaml = require('js-yaml');
const path = require('path');
const fs = require('fs');
const http = require('http');

/**
 * Load configuration from YAML file
 */
function loadConfig(configPath) {
  const fullPath = path.resolve(configPath);
  
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Config file not found: ${fullPath}`);
    process.exit(1);
  }
  
  try {
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const config = yaml.load(fileContents);
    console.log(`📋 Loaded config from: ${configPath}`);
    return config;
  } catch (error) {
    console.error(`❌ Failed to parse config file: ${error.message}`);
    process.exit(1);
  }
}

/**
 * Convert YAML config to internal format
 */
function parseConfig(yamlConfig, overrides = {}) {
  const pdfOptions = yamlConfig.pdf_options || {};
  
  return {
    siteDir: overrides.siteDir || process.env.SITE_DIR || '_site',
    port: overrides.port || parseInt(process.env.PORT) || yamlConfig.server?.port || 8080,
    baseUrl: overrides.baseUrl || process.env.BASE_URL || null,
    outputDir: overrides.outputDir || process.env.PDF_OUTPUT_DIR || 'assets',
    
    targets: yamlConfig.targets || [],
    minFontSize: yamlConfig.rules?.min_font_size || 0,
    renderZoom: yamlConfig.rules?.render_zoom || 1,
    
    pdfOptions: {
      format: pdfOptions.format || 'A4',
      printBackground: pdfOptions.print_background !== false,
      preferCSSPageSize: pdfOptions.prefer_css_page_size !== false,
      displayHeaderFooter: pdfOptions.display_header_footer || false,
      tagged: pdfOptions.tagged !== false,
      outline: pdfOptions.outline !== false,
      margin: pdfOptions.margin || {
        top: '16mm',
        right: '16mm',
        bottom: '16mm',
        left: '16mm'
      }
    },
    
    viewport: {
      width: yamlConfig.viewport?.width || 1200,
      height: yamlConfig.viewport?.height || 800,
      deviceScaleFactor: yamlConfig.viewport?.device_scale_factor || 2
    },
    
    timeout: {
      navigation: yamlConfig.timeout?.navigation || 30000,
      fonts: yamlConfig.timeout?.fonts || 5000,
      network: yamlConfig.timeout?.network || 3000,
      render: yamlConfig.timeout?.render || 2000
    }
  };
}

/**
 * Simple static file server for the Jekyll site
 * Returns an object with { server, port } where port is the actual port the server is listening on
 */
function createServer(siteDir, port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let urlPath = req.url.split('?')[0];
      let filePath = path.join(siteDir, urlPath === '/' ? 'index.html' : urlPath);
      
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      
      if (!fs.existsSync(filePath) && !path.extname(filePath)) {
        filePath += '.html';
      }
      
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      
      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.woff': 'font/woff',
        '.woff2': 'font/woff2',
        '.ttf': 'font/ttf',
        '.eot': 'application/vnd.ms-fontobject',
        '.pdf': 'application/pdf'
      };
      
      const contentType = mimeTypes[ext] || 'application/octet-stream';
      
      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(500);
          res.end('Server Error');
          return;
        }
        res.writeHead(200, { 
          'Content-Type': contentType,
          'Access-Control-Allow-Origin': '*'
        });
        res.end(content);
      });
    });
    
    server.listen(port, '127.0.0.1', () => {
      // Get the actual port the server is listening on (may differ if port was in use)
      const actualPort = server.address().port;
      console.log(`📦 Static server running at http://127.0.0.1:${actualPort}`);
      resolve({ server, port: actualPort });
    });
    
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`⚠️  Port ${port} is in use, trying ${port + 1}...`);
        server.close();
        createServer(siteDir, port + 1).then(resolve).catch(reject);
      } else {
        reject(err);
      }
    });
  });
}

/**
 * Wait for page to be fully loaded with timeout
 */
async function waitForPageReady(page, config) {
  try {
    // Use navigation timeout for DOM content loading (longer timeout for page load)
    await page.waitForLoadState('domcontentloaded', { timeout: config.timeout.navigation });
    
    await page.waitForLoadState('networkidle', { timeout: config.timeout.network }).catch(() => {
      console.log('   ⚠️  Network idle timeout - proceeding anyway');
    });
    
    // Wait for web fonts (e.g. Pretendard from CDN) with configured timeout
    const fontsPromise = page.evaluate(() => document.fonts.ready);
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve('timeout'), config.timeout.fonts));
    const fontWaitResult = await Promise.race([
      fontsPromise.then(() => 'ready'),
      timeoutPromise
    ]);
    if (fontWaitResult === 'timeout') {
      console.log('   ⚠️  Font load timeout - proceeding anyway');
    }

    await page.waitForTimeout(config.timeout.render);
    
  } catch (error) {
    console.log(`   ⚠️  Page ready timeout: ${error.message}`);
  }
}

/**
 * Raise any text that would print below the minimum size (in pt).
 * Returns the number of adjusted elements.
 */
function enforceMinFontSize(page, minPt) {
  return page.evaluate((minPx) => {
    let adjusted = 0;
    for (const element of document.querySelectorAll('main *')) {
      const hasText = [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim());
      if (!hasText || !element.getClientRects().length) continue;
      const size = parseFloat(getComputedStyle(element).fontSize);
      // A size of 0 is used on purpose to hide text in print.
      if (size > 0 && size < minPx - 0.05) {
        element.style.setProperty('font-size', `${minPx}px`, 'important');
        adjusted += 1;
      }
    }
    return adjusted;
  }, minPt * 96 / 72);
}

async function countPages(buffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = pdfjs.getDocument({ data: new Uint8Array(buffer), verbosity: pdfjs.VerbosityLevel.ERRORS });
  const { numPages } = await task.promise;
  await task.destroy();
  return numPages;
}

/**
 * Print the page, tightening it step by step until it fits `max_pages`.
 * Spacing goes first (see `data-pdf-fit` in _print-styles.scss); scaling the
 * whole page is the last resort because it also shrinks the text.
 */
const FIT_STEPS = [
  { name: 'default' },
  { name: 'compact spacing', fit: '1' },
  { name: 'tight spacing', fit: '2' },
  { name: 'tight spacing, 96% scale', fit: '2', scale: 0.96 },
  { name: 'tight spacing, 92% scale', fit: '2', scale: 0.92 },
  { name: 'tight spacing, 88% scale', fit: '2', scale: 0.88 },
];

async function printToFit(page, target, config) {
  let buffer;
  // Chromium snaps every text baseline and box edge to a whole CSS pixel in
  // print. Next to 6.5pt text that is visible: labels float up inside their
  // capsules, each by a different amount. Laying the page out `render_zoom`
  // times larger and scaling it back makes that grid as many times finer.
  const zoom = config.renderZoom;
  await page.evaluate((value) => { document.body.style.zoom = value; }, zoom);
  for (const step of FIT_STEPS) {
    await page.evaluate((fit) => {
      if (fit) document.documentElement.dataset.pdfFit = fit;
    }, step.fit);
    buffer = await page.pdf({ ...config.pdfOptions, scale: (step.scale || 1) / zoom });
    const pages = await countPages(buffer);
    if (!target.max_pages || pages <= target.max_pages) {
      if (step.fit) console.log(`   🔧 Fitted to ${pages} page(s) using ${step.name}`);
      return buffer;
    }
  }
  console.log(`   ⚠️  Still longer than ${target.max_pages} page(s) after every fit step`);
  return buffer;
}

/**
 * Generate PDF from a single page
 */
async function generatePDF(browser, baseUrl, target, outputDir, config) {
  const context = await browser.newContext({
    viewport: {
      width: config.viewport.width,
      height: config.viewport.height
    },
    deviceScaleFactor: config.viewport.deviceScaleFactor,
  });
  
  const page = await context.newPage();
  const url = `${baseUrl}${target.path}`;
  const outputPath = path.join(outputDir, target.output);
  
  console.log(`\n📄 Generating: ${target.output}`);
  console.log(`   URL: ${url}`);
  if (target.title) {
    console.log(`   Title: ${target.title}`);
  }
  
  try {
    await page.emulateMedia({ media: 'print' });
    
    console.log('   ⏳ Loading page...');
    const response = await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: config.timeout.navigation
    });
    // An error page still renders, so without this check it becomes a "successful" PDF.
    if (!response || !response.ok()) {
      throw new Error(`Page returned HTTP ${response ? response.status() : 'no response'}`);
    }
    
    console.log('   ⏳ Waiting for content...');
    await waitForPageReady(page, config);
    
    // Chromium uses the document title as the PDF title.
    if (target.title) {
      await page.evaluate((title) => { document.title = title; }, target.title);
    }
    
    if (config.minFontSize) {
      const adjusted = await enforceMinFontSize(page, config.minFontSize);
      if (adjusted) console.log(`   🔧 Raised ${adjusted} element(s) to ${config.minFontSize}pt`);
    }
    
    console.log('   📝 Generating PDF...');
    fs.writeFileSync(outputPath, await printToFit(page, target, config));
    
    if (fs.existsSync(outputPath)) {
      const stats = fs.statSync(outputPath);
      const sizeKB = (stats.size / 1024).toFixed(2);
      console.log(`   ✅ Created: ${outputPath} (${sizeKB} KB)`);
      return { success: true, path: outputPath, size: stats.size };
    } else {
      throw new Error('PDF file was not created');
    }
    
  } catch (error) {
    console.error(`   ❌ Error: ${error.message}`);
    return { success: false, error: error.message };
  } finally {
    await page.close().catch(() => {});
    await context.close().catch(() => {});
  }
}

/**
 * Main function
 */
async function main() {
  console.log('🚀 PDF Generation Script for jyje.online');
  console.log('=========================================\n');
  
  // Parse command line arguments
  const args = process.argv.slice(2);
  const overrides = {};
  let configPath = process.env.PDF_CONFIG || 'pdf-config.yml';
  let targetFilter = null;
  
  args.forEach(arg => {
    if (arg.startsWith('--config=')) {
      configPath = arg.split('=')[1];
    } else if (arg.startsWith('--site-dir=')) {
      overrides.siteDir = arg.split('=')[1];
    } else if (arg.startsWith('--output-dir=')) {
      overrides.outputDir = arg.split('=')[1];
    } else if (arg.startsWith('--base-url=')) {
      overrides.baseUrl = arg.split('=')[1];
    } else if (arg.startsWith('--port=')) {
      overrides.port = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--targets=')) {
      targetFilter = arg.split('=')[1].toLowerCase();
    }
  });
  
  // Load and parse configuration
  const yamlConfig = loadConfig(configPath);
  const config = parseConfig(yamlConfig, overrides);
  
  // Filter targets if --targets argument is provided
  if (targetFilter) {
    config.targets = config.targets.filter(target => {
      const outputLower = target.output.toLowerCase();
      const pathLower = target.path.toLowerCase();
      return outputLower.includes(targetFilter) || pathLower.includes(targetFilter);
    });
    
    if (config.targets.length === 0) {
      console.error(`❌ No PDF targets found matching filter: ${targetFilter}`);
      process.exit(1);
    }
    console.log(`🔍 Filtered to ${config.targets.length} target(s) matching "${targetFilter}"`);
  }
  
  // Validate targets
  if (!config.targets || config.targets.length === 0) {
    console.error('❌ No PDF targets defined in config file');
    process.exit(1);
  }
  
  console.log(`📑 Found ${config.targets.length} PDF target(s)`);
  
  // Resolve paths
  const siteDir = path.resolve(config.siteDir);
  const outputDir = path.resolve(config.outputDir);
  
  // Verify site directory exists
  if (!fs.existsSync(siteDir)) {
    console.error(`❌ Site directory not found: ${siteDir}`);
    console.error('   Please run "bundle exec jekyll build" first.');
    process.exit(1);
  }
  
  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  let server = null;
  let serverPort = null;
  let baseUrl = config.baseUrl;
  let browser = null;
  
  try {
    // Start local server if no base URL provided
    if (!baseUrl) {
      const serverInfo = await createServer(siteDir, config.port);
      server = serverInfo.server;
      serverPort = serverInfo.port;
      baseUrl = `http://127.0.0.1:${serverPort}`;
    }
    
    // Launch browser
    console.log('🌐 Launching browser...');
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--font-render-hinting=none'
      ]
    });
    
    // Generate PDFs sequentially
    const results = [];
    for (const target of config.targets) {
      let result = await generatePDF(browser, baseUrl, target, outputDir, config);
      for (let retry = 1; !result.success && retry <= 2; retry += 1) {
        console.log(`   🔁 Retry ${retry}/2`);
        result = await generatePDF(browser, baseUrl, target, outputDir, config);
      }
      results.push({ ...result, target });
    }
    
    // Summary
    console.log('\n=========================================');
    console.log('📊 Summary');
    console.log('=========================================');
    
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);
    
    console.log(`\n✅ Successful: ${successful.length}`);
    successful.forEach(r => {
      console.log(`   - ${r.target.output}`);
    });
    
    if (failed.length > 0) {
      console.log(`\n❌ Failed: ${failed.length}`);
      failed.forEach(r => {
        console.log(`   - ${r.target.output}: ${r.error}`);
      });
    }
    
    // Exit with error if any failed
    if (failed.length > 0) {
      process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  } finally {
    // Close browser
    if (browser) {
      await browser.close().catch(() => {});
      console.log('\n🌐 Browser closed');
    }
    
    // Close server
    if (server) {
      server.close();
      console.log('📦 Server stopped');
    }
  }
}

// Run
main();
