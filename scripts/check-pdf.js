#!/usr/bin/env node

/**
 * PDF lint for the generated resume and portfolio files.
 *
 * Problems in the PDF itself. scripts/generate-pdf.js already corrects page
 * count and font size, so these mean that a correction was not enough. They are
 * reported without failing the run; pass --strict to exit with code 1.
 *   missing      the file was not generated
 *   pages        more pages than the target's `max_pages`
 *   title        PDF title differs from the target's `title`
 *   structure    accessibility tags or bookmarks are missing
 *   type3-font   text embedded as Type 3 (wrong Pretendard build installed)
 *   font-size    text smaller than `rules.min_font_size`
 *
 * Data warnings that need a content decision:
 *   expired      a listed certificate is past its expiry date
 *   highlight    a note promises highlighted skills but none is marked with `*`
 *
 * Usage:
 *   node scripts/check-pdf.js [--config=pdf-config.yml] [--dir=assets] [--strict]
 *
 * Environment Variables:
 *   PDF_OUTPUT_DIR - directory containing the PDFs (default: assets)
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const SAMPLES_PER_RULE = 5;

function option(name, fallback) {
  const arg = process.argv.slice(2).find((value) => value.startsWith(`--${name}=`));
  return arg ? arg.slice(name.length + 3) : fallback;
}

async function checkPdf(pdfjs, file, target, rules) {
  const errors = [];
  const task = pdfjs.getDocument({
    data: new Uint8Array(fs.readFileSync(file)),
    verbosity: pdfjs.VerbosityLevel.ERRORS,
  });
  const pdf = await task.promise;

  if (target.max_pages && pdf.numPages > target.max_pages) {
    errors.push(['pages', `${pdf.numPages} pages, at most ${target.max_pages} allowed`]);
  }

  const { info } = await pdf.getMetadata();
  if (target.title && info.Title !== target.title) {
    errors.push(['title', `"${info.Title}", expected "${target.title}"`]);
  }
  if (!(await pdf.getMarkInfo())?.get('Marked')) errors.push(['structure', 'PDF is not tagged']);
  if (!(await pdf.getOutline())?.length) errors.push(['structure', 'PDF has no bookmarks']);

  const type3 = new Set();
  const small = new Map();
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number);
    await page.getOperatorList(); // Resolves the fonts into commonObjs.
    const { items } = await page.getTextContent();
    for (const item of items) {
      if (!item.str?.trim()) continue;
      const font = page.commonObjs.get(item.fontName);
      if (font.isType3Font) {
        // Skia names Type 3 fonts only in the descriptor, so fall back to the text.
        const name = font.name || 'unnamed';
        const allowed = rules.type3_font_allow.some((allow) => name.includes(allow))
          || /^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(item.str);
        if (!allowed) type3.add(`p${number} "${item.str.trim().slice(0, 40)}"`);
      } else {
        // Type 3 glyph space is not normalised, so only measure regular fonts.
        const size = Math.hypot(item.transform[2], item.transform[3]);
        if (size < rules.min_font_size - 0.05) {
          small.set(`p${number} "${item.str.trim().slice(0, 40)}"`, size);
        }
      }
    }
  }
  if (type3.size) {
    errors.push(['type3-font', `${type3.size} text run(s), e.g. ${[...type3].slice(0, SAMPLES_PER_RULE).join(', ')}`]);
  }
  if (small.size) {
    const samples = [...small].slice(0, SAMPLES_PER_RULE).map(([text, size]) => `${text} ${size.toFixed(1)}pt`);
    errors.push(['font-size', `${small.size} text run(s) below ${rules.min_font_size}pt, e.g. ${samples.join(', ')}`]);
  }

  await task.destroy();
  return errors;
}

function checkData(file) {
  const warnings = [];
  const data = yaml.load(fs.readFileSync(file, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);

  for (const cert of data.certificates || []) {
    if (typeof cert.expired === 'string' && cert.expired < today) {
      warnings.push(['expired', `${cert.title} expired on ${cert.expired}`]);
    }
  }

  const note = data.basics?.contents?.skills?.note;
  const keywords = (data.skills || []).flatMap((skill) => skill.keywords || []);
  if (note && /강조|highlight/i.test(note) && !keywords.some((keyword) => String(keyword).includes('*'))) {
    warnings.push(['highlight', 'the skills note mentions highlighted items, but no keyword is marked with "*"']);
  }
  return warnings;
}

function report(source, [rule, message]) {
  console.log(`   ⚠️  [${rule}] ${message}`);
  if (process.env.GITHUB_ACTIONS) console.log(`::warning title=PDF lint (${rule})::${source}: ${message}`);
}

async function main() {
  const config = yaml.load(fs.readFileSync(option('config', 'pdf-config.yml'), 'utf8'));
  const dir = option('dir', process.env.PDF_OUTPUT_DIR || 'assets');
  const rules = { min_font_size: 0, type3_font_allow: [], ...config.rules };
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  let errorCount = 0;

  for (const target of config.targets) {
    const file = path.join(dir, target.output);
    console.log(`\n📄 ${target.output}`);
    const errors = fs.existsSync(file)
      ? await checkPdf(pdfjs, file, target, rules)
      : [['missing', `${file} was not generated`]];
    const warnings = target.data ? checkData(target.data) : [];
    errors.forEach((error) => report(target.output, error));
    warnings.forEach((warning) => report(target.data, warning));
    if (!errors.length) console.log('   ✅ PDF rules passed');
    errorCount += errors.length;
  }

  if (errorCount) {
    console.error(`\nPDF lint: ${errorCount} problem(s) found.`);
    if (process.argv.includes('--strict')) process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`PDF lint: ${error.stack}`);
  process.exitCode = 2;
});
