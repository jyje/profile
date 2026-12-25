#!/usr/bin/env node

/**
 * Site releases, built on Changesets.
 *
 *   version [YYYY-MM-DD]  Consume .changeset/*.md: bump package.json, write CHANGELOG.md,
 *                         and stamp the release label (vX.Y.Z(YYYY-MM-DD)).
 *   notes [file]          Print tag=, title= lines for the current version; write its notes to file.
 *   check [base]          Say whether the branch has a changeset. Never fails.
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CHANGELOG = path.join(ROOT, 'CHANGELOG.md');
const DATA = path.join(ROOT, '_data', 'release.yml');

// Plain vX.Y.Z tags belong to the Hyde and Hydejack history this repository was forked from.
const TAG_PREFIX = 'site-v';

const siteVersion = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, stdio: 'inherit' });

function version(date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date())) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Not a YYYY-MM-DD date: ${date}`);

  const before = siteVersion();
  run('npx', ['--no-install', 'changeset', 'version']);
  const next = siteVersion();
  if (next === before) throw new Error('No changesets to release. Add one with: npm run changeset');

  const label = `v${next}(${date})`;
  const heading = `## ${next}\n`;
  const log = fs.readFileSync(CHANGELOG, 'utf8');
  if (!log.includes(heading)) throw new Error(`CHANGELOG.md has no "${heading.trim()}" heading`);
  fs.writeFileSync(CHANGELOG, log.replace(heading, `## ${label}\n`));
  fs.writeFileSync(
    DATA,
    `# Written by scripts/release.js. The site footer shows it.\nversion: "${next}"\ndate: "${date}"\ntag: "${TAG_PREFIX}${next}"\n`
  );

  run('npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund']);
  console.log(`\n${label} is ready. Commit it; the release is published after the next deployment of main.`);
}

function notes(file) {
  const current = siteVersion();
  const log = fs.existsSync(CHANGELOG) ? fs.readFileSync(CHANGELOG, 'utf8') : '';
  const section = log.split(/^(?=## )/m).find((part) => part.startsWith(`## v${current}(`));
  if (!section) {
    console.error(`CHANGELOG.md has no entry for v${current}, so there is nothing to release.`);
    return;
  }

  const [heading, ...body] = section.trim().split('\n');
  if (file) fs.writeFileSync(file, `${body.join('\n').trim()}\n`);
  console.log(`tag=${TAG_PREFIX}${current}`);
  console.log(`title=${heading.slice(3)}`);
}

function check(base = 'origin/main') {
  const changed = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { cwd: ROOT, encoding: 'utf8' }).split('\n');
  const found = changed.some((f) => (/^\.changeset\/.+\.md$/.test(f) && !f.endsWith('README.md')) || f === 'CHANGELOG.md');
  console.log(found ? 'Changeset found.' : '::notice title=changeset::No changeset. Add one with "npm run changeset" if visitors will notice this change.');
}

const [command, argument] = process.argv.slice(2);
const commands = { version, notes, check };
if (!commands[command]) {
  console.error(`Usage: node scripts/release.js <${Object.keys(commands).join('|')}>`);
  process.exit(1);
}
try {
  commands[command](argument);
} catch (error) {
  console.error(`❌ ${error.message}`);
  process.exit(1);
}
