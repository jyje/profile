#!/usr/bin/env node

/**
 * Checks the site as data: /data/index.json, the JSON and Markdown of each page,
 * and llms.txt. _plugins/ai_data.rb writes them. See docs/AI-DATA.md.
 *
 * Usage:
 *   node scripts/check-data.js
 *   SITE_DIR=_site node scripts/check-data.js
 */

const fs = require('fs');
const path = require('path');

const siteDir = path.resolve(process.env.SITE_DIR || '_site');
const errors = [];

const read = (file) => fs.readFileSync(path.join(siteDir, file), 'utf8');

/** The file for a public address of this site, or null for another site. */
function fileFor(url, root) {
  if (!url.startsWith(root)) return null;
  const name = decodeURIComponent(url.slice(root.length).split('#')[0]) || 'index.html';
  const candidates = [name, `${name}.html`, path.join(name, 'index.html')];
  return candidates.find((f) => {
    const full = path.join(siteDir, f);
    return fs.existsSync(full) && fs.statSync(full).isFile();
  }) || '';
}

function readJson(file) {
  try {
    return JSON.parse(read(file));
  } catch (err) {
    errors.push(`${file}: ${err.message}`);
    return null;
  }
}

function checkDocument(entry, root) {
  const name = entry.url.slice(root.length);
  const page = fileFor(entry.url, root);
  const json = fileFor(entry.json, root);
  if (!page) return errors.push(`${name}: the page does not exist`);
  if (!json) return errors.push(`${name}: ${entry.json} does not exist`);
  if (!read(page).includes(entry.json)) errors.push(`${name}: the page does not link to its JSON`);
  if (entry.translation && !fileFor(entry.translation, root)) errors.push(`${name}: the translation does not exist`);

  const data = readJson(json);
  if (!data) return undefined;
  for (const key of ['title', 'description', 'lang']) {
    if (!data[key]) errors.push(`${name}: no ${key}`);
  }

  if (entry.type === 'post') {
    const markdown = entry.markdown && fileFor(entry.markdown, root);
    if (!markdown) errors.push(`${name}: no Markdown`);
    else if (/\{%|\{:|^[*-] .*\bTOC$/m.test(read(markdown).replace(/^```[\s\S]*?^```/gm, ''))) {
      errors.push(`${name}: the Markdown still has Liquid or kramdown attributes`);
    }
    if (!data.sections || !data.sections.length) errors.push(`${name}: no sections`);
    // A value that was not translated would stay an object with a "ko" key
    if (/"(ko|en)":/.test(JSON.stringify(data.facts || {}))) errors.push(`${name}: facts without a language`);
  } else if (!data.content || !data.content.work) {
    errors.push(`${name}: no work experience`);
  }
  return undefined;
}

const index = readJson('data/index.json');
if (index) {
  index.documents.forEach((entry) => checkDocument(entry, index.site));

  const links = [...read('llms.txt').matchAll(/\]\((https?:[^)]+)\)/g)].map((m) => m[1]);
  links.filter((url) => fileFor(url, index.site) === '').forEach((url) => errors.push(`llms.txt: ${url} does not exist`));
  index.documents.filter((entry) => entry.type === 'post' && !links.includes(entry.markdown))
    .forEach((entry) => errors.push(`llms.txt: ${entry.markdown} is not listed`));

  console.log(`Checked ${index.documents.length} documents and ${links.length} links of llms.txt.`);
}

if (errors.length) {
  errors.forEach((e) => console.error(`  ERR:  ${e}`));
  process.exit(1);
}
console.log('All data checks passed.');
