#!/usr/bin/env node

/**
 * Updates the <!-- lighthouse:en --> and <!-- lighthouse:ko --> sections in
 * README.md with the 4-gauge SVG gallery and summary metrics table.
 *
 * Usage:
 *   node scripts/update-lighthouse-readme.js <report-dir> <image-commit-sha>
 */

const { readFileSync, writeFileSync } = require('fs');
const { join } = require('path');

const [reportDirectory, imageRevision] = process.argv.slice(2);
if (!reportDirectory || !/^[a-f0-9]{40}$/.test(imageRevision)) {
  throw new Error('Usage: node scripts/update-lighthouse-readme.js <report-dir> <40-char-commit-sha>');
}

const REPO = 'jyje/profile';
const README_PATH = 'README.md';
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const languages = ['en', 'ko'];
const devices = ['mobile', 'desktop'];
const header = ['Device', 'Performance', 'Accessibility', 'Best Practices', 'SEO', 'LCP'];
const deviceLabels = { mobile: 'Mobile', desktop: 'Desktop' };

const reports = new Map();
for (const language of languages) {
  const rows = devices.map((device) => {
    const name = `lighthouse-${language}-${device}`;
    const report = JSON.parse(readFileSync(join(reportDirectory, `${name}.report.json`), 'utf8'));
    const scores = categories.map((category) => report.categories[category]?.score);
    const lcp = report.audits['largest-contentful-paint']?.numericValue;
    if (
      report.runtimeError ||
      scores.some((score) => !Number.isFinite(score) || score < 0 || score > 1) ||
      !Number.isFinite(lcp) ||
      lcp < 0
    ) {
      throw new Error(`Invalid Lighthouse report: ${name}`);
    }
    return {
      device,
      scores: scores.map((score) => Math.round(score * 100)),
      lcp: (lcp / 1000).toFixed(2),
    };
  });
  reports.set(language, rows);
}

let content = readFileSync(README_PATH, 'utf8');
for (const language of languages) {
  const region = new RegExp(`(<!-- lighthouse:${language} -->)[\\s\\S]*?(<!-- /lighthouse:${language} -->)`, 'g');
  if ([...content.matchAll(region)].length !== 1) {
    throw new Error(`Expected exactly one <!-- lighthouse:${language} --> region in ${README_PATH}`);
  }

  const images = devices.map((device) => {
    const name = `lighthouse-${language}-${device}`;
    const alt = `Lighthouse ${language.toUpperCase()} · ${deviceLabels[device]}`;
    return `<img width="420" alt="${alt}" src="https://raw.githubusercontent.com/${REPO}/${imageRevision}/${name}.svg">`;
  });
  const gallery = ['<table>', '  <tr>', ...images.map((img) => `    <td>${img}</td>`), '  </tr>', '</table>'].join('\n');
  const rows = reports.get(language).map(({ device, scores, lcp }) =>
    [deviceLabels[device], ...scores, `${lcp} s`].join(' | ')
  );
  const table = [header.join(' | '), '--- | ---: | ---: | ---: | ---: | ---:', ...rows]
    .map((row) => `| ${row} |`)
    .join('\n');

  content = content.replace(region, (_, start, end) => `${start}\n\n${gallery}\n\n${table}\n\n${end}`);
}

writeFileSync(README_PATH, content, 'utf8');
console.log(`Updated ${README_PATH} with Lighthouse commit ${imageRevision}`);
