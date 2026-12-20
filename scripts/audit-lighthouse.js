#!/usr/bin/env node

/**
 * Automated Lighthouse Audit Script for jyje.online
 *
 * Audits English (/en/) and Korean (/) homepages across Mobile and Desktop,
 * saving JSON/HTML reports and generating 4-gauge SVG summary cards matching
 * the style used in thisability27/this-ability-network.
 *
 * Environment variables:
 *   SITE_URL          - Base URL to audit (default: https://jyje.online)
 *   AUDIT_LABEL       - Short version/commit label shown in SVG header
 *   LIGHTHOUSE_OUTPUT - Directory to write reports and SVGs (default: .lighthouse)
 *   CHROME_PATH       - Optional path to Chrome/Chromium executable
 */

const { execFileSync } = require('child_process');
const { mkdirSync, readFileSync, writeFileSync } = require('fs');
const { join, resolve } = require('path');

const categories = [
  ['performance', 'Performance'],
  ['accessibility', 'Accessibility'],
  ['best-practices', 'Best Practices'],
  ['seo', 'SEO'],
];

const TARGETS = [
  { language: 'en', path: 'en/' },
  { language: 'ko', path: '' },
];

const DEVICES = ['mobile', 'desktop'];

function main() {
  const siteUrl = process.env.SITE_URL || 'https://jyje.online';
  const label = process.env.AUDIT_LABEL || new Date().toISOString().slice(0, 10);
  const outputDir = resolve(process.env.LIGHTHOUSE_OUTPUT || '.lighthouse');
  const site = new URL(siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`);

  mkdirSync(outputDir, { recursive: true });

  const chromeFlags = '--headless=new --no-sandbox';
  const extraEnv = { ...process.env };

  for (const { language, path } of TARGETS) {
    for (const device of DEVICES) {
      const url = new URL(path, site);
      const reportPath = join(outputDir, `lighthouse-${language}-${device}`);
      const preset = device === 'desktop' ? ['--preset=desktop'] : [];

      console.log(`\nAuditing ${language.toUpperCase()} (${device}): ${url.href}`);
      execFileSync(
        'npx',
        [
          '--yes',
          'lighthouse@13.7.0',
          url.href,
          ...preset,
          '--only-categories=performance,accessibility,best-practices,seo',
          `--chrome-flags=${chromeFlags}`,
          '--output=json',
          '--output=html',
          `--output-path=${reportPath}`,
        ],
        { stdio: 'inherit', env: extraEnv }
      );

      const report = JSON.parse(readFileSync(`${reportPath}.report.json`, 'utf8'));
      if (report.runtimeError) {
        throw new Error(`Lighthouse runtime error for ${url.href}: ${report.runtimeError.message}`);
      }

      const gauges = categories.map(([id, categoryLabel], index) => {
        const score = report.categories[id]?.score;
        if (!Number.isFinite(score) || score < 0 || score > 1) {
          throw new Error(`Invalid Lighthouse score for ${id} at ${url.href}`);
        }
        const points = Math.round(score * 100);
        const color = points >= 90 ? '#187548' : points >= 50 ? '#965400' : '#bc2635';
        const x = 62 + index * 124;
        return `<g transform="translate(${x} 74)" fill="${color}" text-anchor="middle">
  <circle r="24" fill="none" stroke="#e2e8f0" stroke-width="5"/>
  <circle r="24" fill="none" stroke="${color}" stroke-width="5" pathLength="100" stroke-dasharray="${points} 100" transform="rotate(-90)"/>
  <text y="7" font-size="19" font-weight="bold">${points}</text>
  <text y="46" fill="#334155" font-size="12">${categoryLabel}</text>
</g>`;
      });

      const heading = `Lighthouse · ${language.toUpperCase()} · ${device} · ${label}`;
      writeFileSync(
        `${reportPath}.svg`,
        `<svg xmlns="http://www.w3.org/2000/svg" width="496" height="136" viewBox="0 0 496 136" role="img" aria-label="${heading}">
<rect width="496" height="136" rx="10" fill="#f8fafc"/>
<g font-family="system-ui, sans-serif">
<text x="16" y="25" fill="#0f172a" font-size="14" font-weight="bold">${heading}</text>
${gauges.join('\n')}
</g>
</svg>
`
      );
      console.log(`Generated ${reportPath}.svg`);
    }
  }
}

main();
