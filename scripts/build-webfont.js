#!/usr/bin/env node

/**
 * Builds the web font of the site: Pretendard, reduced to the characters the site uses.
 *
 * Small files on the same host can be preloaded, so the text is drawn in the right font from the
 * start. The CDN build comes in many files after the first paint, and the text moved when they arrived.
 *
 *   latin  Latin letters, digits, and punctuation: preloaded on every page
 *   ko     other characters of the Korean home page and resume: preloaded on Korean pages
 *   rest   everything else: loaded only by pages that need it
 *
 * Pretendard is under the SIL Open Font License with a reserved font name, so the reduced copy has a
 * name of its own, "Jyje Online". The unicode ranges go to _data/webfont.json for
 * _includes/head/web-font.html, which uses the CDN if that file is missing.
 *
 * Usage: npm run build:font   (part of npm run build, before Jekyll)
 */

const fs = require('fs');
const path = require('path');
const fontverter = require('fontverter');
const subsetFont = require('subset-font');

const ROOT = path.resolve(__dirname, '..');
const SOURCE = path.join(ROOT, '_fonts/PretendardVariable.woff2');
const OUTPUT_DIR = path.join(ROOT, 'assets/fonts');
const DATA = path.join(ROOT, '_data/webfont.json');

// Everything that can hold text of a page. Extra characters only cost a few bytes.
const TEXT_FILES = /\.(md|html|ya?ml|js|json)$/;
const SKIPPED = new Set(['node_modules', 'vendor', '_site', 'assets', 'docs', 'scripts', 'tmp', 'temp']);

// The text of the Korean pages that most visitors open first.
const KO_FILES = ['index.md', 'ko/index.md', 'ko/resume.md', '_data/resume-ko.yml', '_data/strings.yml'];

// Always included, for text that is made while building or in the browser (dates, durations, search).
const ALWAYS = `${range(0x20, 0x7e)}\u00a0–—‘’“”•…→←↑↓×·년개월일`;

function range(from, to) {
  return String.fromCodePoint(...Array.from({ length: to - from + 1 }, (_, i) => from + i));
}

function* textFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || SKIPPED.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* textFiles(file);
    else if (TEXT_FILES.test(entry.name)) yield file;
  }
}

// Replaces the reserved name inside the font. Both names have ten letters, so no offset changes.
function rename(sfnt) {
  const font = Buffer.from(sfnt);
  const utf16 = (s) => Buffer.from(s, 'utf16le').swap16();
  for (let i = 0; i < font.readUInt16BE(4); i += 1) {
    const record = 12 + i * 16;
    if (font.toString('latin1', record, record + 4) !== 'name') continue;
    const start = font.readUInt32BE(record + 8);
    const table = font.subarray(start, start + font.readUInt32BE(record + 12));
    for (const encode of [utf16, Buffer.from]) {
      const from = encode('Pretendard');
      for (let at = table.indexOf(from); at !== -1; at = table.indexOf(from, at)) {
        encode('JyjeOnline').copy(table, at);
      }
    }
  }
  return font;
}

// U+24D2 (ⓒ) is in the footer and U+2756 (❖) between the sections of the home pages.
const LATIN_RANGE = 'U+20-24F,U+2000-22FF,U+24D2,U+2756';
const isLatin = (c) => /[\u0020-\u024f\u2000-\u22ff\u24d2\u2756]/.test(c);
// Drawn by the emoji font of the system.
const isEmoji = (c) => /\p{Extended_Pictographic}|\p{Regional_Indicator}|[\ufe00-\ufe0f]/u.test(c);

const readCharacters = (file) => [...fs.readFileSync(file, 'utf8')];

// "U+AC00-AC01,U+AC10"
function unicodeRange(characters) {
  const runs = [];
  for (const code of characters.map((c) => c.codePointAt(0)).sort((a, b) => a - b)) {
    const last = runs[runs.length - 1];
    if (last && code === last[1] + 1) last[1] = code;
    else runs.push([code, code]);
  }
  const hex = (code) => code.toString(16).toUpperCase();
  return runs.map(([from, to]) => `U+${hex(from)}${to > from ? `-${hex(to)}` : ''}`).join(',');
}

async function build(name, characters) {
  const subset = await subsetFont(fs.readFileSync(SOURCE), characters.join(''), {
    targetFormat: 'sfnt',
    variationAxes: { wght: { min: 400, max: 900 } },
  });
  const font = await fontverter.convert(rename(subset), 'woff2');
  fs.writeFileSync(path.join(OUTPUT_DIR, `jyje-online-${name}.woff2`), font);
  console.log(`build-webfont: ${name}, ${characters.length} characters, ${Math.round(font.length / 1024)} KiB`);
}

async function main() {
  const all = new Set(ALWAYS);
  for (const file of textFiles(ROOT)) readCharacters(file).forEach((c) => all.add(c));
  const first = new Set(KO_FILES.flatMap((file) => readCharacters(path.join(ROOT, file))).concat([...ALWAYS]));

  const used = [...all].filter((c) => c >= ' ' && !isEmoji(c));
  const latin = [...all].filter(isLatin);
  const ko = used.filter((c) => !isLatin(c) && first.has(c));
  const rest = used.filter((c) => !isLatin(c) && !first.has(c));

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  await Promise.all([build('latin', latin), build('ko', ko), build('rest', rest)]);

  // The ranges must not overlap: a browser loads every file whose range holds a character it needs.
  const ranges = [
    { name: 'latin', range: LATIN_RANGE },
    { name: 'ko', range: unicodeRange(ko) },
    { name: 'rest', range: unicodeRange(rest) },
  ];
  fs.writeFileSync(DATA, `${JSON.stringify(ranges, null, 2)}\n`);
}

main().catch((error) => {
  // The site still works with the CDN font, so the build goes on.
  fs.rmSync(DATA, { force: true });
  console.log(`::warning::build-webfont: the CDN font is used instead (${error.message})`);
});
