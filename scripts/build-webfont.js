#!/usr/bin/env node

/**
 * Builds the web font of the site: Pretendard, reduced to the characters the site uses.
 *
 * One small file on the same host can be preloaded, so the text is drawn in the right font from the
 * start. The CDN build comes in many files after the first paint, and the text moved when they arrived.
 *
 * Pretendard is under the SIL Open Font License with a reserved font name, so the reduced copy has a
 * name of its own, "Jyje Online". If the file is not built, links-static.html uses the CDN instead.
 *
 * Usage: npm run build:font   (part of npm run build, before Jekyll)
 */

const fs = require('fs');
const path = require('path');
const fontverter = require('fontverter');
const subsetFont = require('subset-font');

const ROOT = path.resolve(__dirname, '..');
const SOURCE = path.join(ROOT, '_fonts/PretendardVariable.woff2');
const OUTPUT = path.join(ROOT, 'assets/fonts/jyje-online.woff2');

// Everything that can hold text of a page. Extra characters only cost a few bytes.
const TEXT_FILES = /\.(md|html|ya?ml|js|json)$/;
const SKIPPED = new Set(['node_modules', 'vendor', '_site', 'assets', 'docs', 'scripts', 'tmp', 'temp']);

// Always included, for text that is made while building or in the browser (dates, durations, search).
const ALWAYS = `${range(0x20, 0x7e)}${range(0xa0, 0xff)}–—‘’“”•…→←↑↓×·년개월일`;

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

async function main() {
  const characters = new Set(ALWAYS);
  for (const file of textFiles(ROOT)) {
    for (const character of fs.readFileSync(file, 'utf8')) characters.add(character);
  }

  const subset = await subsetFont(fs.readFileSync(SOURCE), [...characters].join(''), {
    targetFormat: 'sfnt',
    variationAxes: { wght: { min: 400, max: 900 } },
  });
  const font = await fontverter.convert(rename(subset), 'woff2');

  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  fs.writeFileSync(OUTPUT, font);
  console.log(
    `build-webfont: ${path.relative(ROOT, OUTPUT)}, ${characters.size} characters, ${Math.round(font.length / 1024)} KiB`
  );
}

main().catch((error) => {
  // The site still works with the CDN font, so the build goes on.
  fs.rmSync(OUTPUT, { force: true });
  console.log(`::warning::build-webfont: the CDN font is used instead (${error.message})`);
});
