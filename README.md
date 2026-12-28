[![Publish GitHub Pages](https://github.com/jyje/profile/actions/workflows/publish-github-pages.yml/badge.svg?branch=main)](https://github.com/jyje/profile/actions/workflows/publish-github-pages.yml)

# profile

Personal portfolio website powered by Jekyll with Hydejack theme.

**Live Site**: [https://jyje.online](https://jyje.online)

## Features

- Resume and Portfolio pages with PDF download support
- Automatic PDF generation during CI/CD
- Korean and English language support
- Blog posts, certifications, and works showcase

## Development

### Prerequisites

- Ruby 4.0
- Node.js 26 (LTS; 22.13 or later also works)
- Bundler

### Run the site locally

```bash
# 1. Get the branch to look at (main, or the branch of a pull request)
git fetch origin
git switch docs/ddd-seoul-2026-talk

# 2. Install what the site needs
bundle install
npm ci
(cd assets && npx bower install)   # KaTeX and MathJax, for posts with formulas

# 3. Build JavaScript, CSS, and the web font
npm run build

# 4. Start the server
bundle exec jekyll serve --livereload
```

The site is then at `http://localhost:4000`. Press `Ctrl+C` to stop it.

- Edits to posts and data appear by themselves. After a change to `_js/`, a `.pre.scss` file, or text with new
  characters, run `npm run build` again. After a change to `_config.yml`, start the server again.
- Step 3 writes `_sass/**/__inline__` and `__link__` again. If git shows changes there and you did not edit a
  `.pre.scss` file, undo them with `git restore _sass`.
- If the files of a page are not seen as changed, add `--force_polling`.

| Page | Address |
|---|---|
| Home | `/` and `/en/` |
| Resume, portfolio | `/ko/resume`, `/ko/portfolio`, and the same in `/en/` |
| Posts | `/ko/posts`, `/en/posts` |
| Data for AI | `/llms.txt`, `/data/index.json` ([docs/AI-DATA.md](docs/AI-DATA.md)) |

## Releases

Changes are collected as [changesets](.changeset/README.md) and released as `vX.Y.Z(YYYY-MM-DD)`.
See [CHANGELOG.md](CHANGELOG.md) and the [roadmap](docs/ROADMAP.md).

```bash
npm run changeset        # describe a change
npm run release:version  # turn the waiting changesets into a release
```

## Print Mode

The maintained Resume and Portfolio pages support a local A4 print-preview mode. Append
`?print=1` while the site is running on `localhost` or `127.0.0.1`; the preview is disabled on
the public site and does not open the browser print dialog automatically.

| Page | Web path | Local print preview |
| --- | --- | --- |
| English Resume | `/en/resume` | `/en/resume?print=1` |
| Korean Resume | `/ko/resume` | `/ko/resume?print=1` |
| English Portfolio | `/en/portfolio` | `/en/portfolio?print=1` |
| Korean Portfolio | `/ko/portfolio` | `/ko/portfolio?print=1` |

Resume preview uses a fixed 70/30 two-column A4 layout. Portfolio preview is one column by
default; append `&cols=2` (for example, `/ko/portfolio?print=1&cols=2`) to inspect its optional
two-column layout. The preview toolbar controls visual zoom and per-monitor physical-size
calibration without changing the A4 content layout. When content exceeds one page, the preview
stacks numbered A4 sheets vertically and moves a card that would cross the bottom margin to the
next sheet. Portfolio's optional `cols=2` preview shows the same page boundaries while leaving
its multi-column card flow to the browser's real print engine.

The same four pages are the supported PDF-generation targets in `pdf-config.yml`. Use the
page's Print button or the browser print command for direct printing; use the generated PDF
button for the CI-built A4 artifact.

## PDF Generation

Resume and project portfolio PDFs are automatically generated during GitHub Actions deployment.

### Configuration

PDF generation is configured via `pdf-config.yml` at the project root:

```yaml
# PDF targets to generate
targets:
  - path: /en/resume
    output: jeayoungjeon-resume-en.pdf
    title: "Resume - Jeayoung Jeon"
  # ... more targets

# PDF options (format, margins, etc.)
pdf_options:
  format: A4
  margin:
    top: 8mm
    # ...
```

### Local PDF Generation

To generate PDFs locally:

```bash
# 1. First, build the Jekyll site
bundle exec jekyll build

# 2. Install Playwright browser (first time only)
npx playwright install chromium

# 3. Generate PDFs
npm run generate-pdf
```

PDFs will be created in the `assets/` directory (as configured in `pdf-config.yml`).

### CI/CD PDF Generation

PDFs are generated on every GitHub Actions deployment (`.github/workflows/publish-github-pages.yml`) into `_site/assets/` using Playwright Chromium and Pretendard fonts, so all four PDF download links stay up to date on the live site. You can also trigger a manual run via the "Run workflow" button in GitHub Actions.

## Building

```bash
# Production build
JEKYLL_ENV=production bundle exec jekyll build

# Build JavaScript/CSS assets
npm run build
```

## Dependency Management

### Bower Dependencies

This project uses Bower to manage frontend dependencies (KaTeX, MathJax). These dependencies are automatically installed during CI/CD, but you need to install them manually for local development:

```bash
# Install Bower dependencies
cd assets && npx bower install && cd ..

# Or from project root
cd assets
npx bower install
cd ..
```

**Note**: `assets/bower_components/` is gitignored and will be automatically installed during CI/CD builds. You don't need to commit these files.

## Optimization

GitHub Actions measures the deployed English (`/en/`) and Korean (`/`) homepages after each deployment to `main`. The images and tables below show the latest Lighthouse audit. Full reports are available in the [Lighthouse workflow artifacts](https://github.com/jyje/profile/actions/workflows/lighthouse.yml).

### English

<!-- lighthouse:en -->

<table>
  <tr>
    <td><img width="420" alt="Lighthouse EN · Mobile" src="https://raw.githubusercontent.com/jyje/profile/9bc1b198075d3682cadb2e93417ac96803fc1c02/lighthouse-en-mobile.svg"></td>
    <td><img width="420" alt="Lighthouse EN · Desktop" src="https://raw.githubusercontent.com/jyje/profile/9bc1b198075d3682cadb2e93417ac96803fc1c02/lighthouse-en-desktop.svg"></td>
  </tr>
</table>

| Device | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 99 | 100 | 100 | 100 | 1.58 s |
| Desktop | 100 | 100 | 100 | 100 | 0.48 s |

<!-- /lighthouse:en -->

### Korean

<!-- lighthouse:ko -->

<table>
  <tr>
    <td><img width="420" alt="Lighthouse KO · Mobile" src="https://raw.githubusercontent.com/jyje/profile/9bc1b198075d3682cadb2e93417ac96803fc1c02/lighthouse-ko-mobile.svg"></td>
    <td><img width="420" alt="Lighthouse KO · Desktop" src="https://raw.githubusercontent.com/jyje/profile/9bc1b198075d3682cadb2e93417ac96803fc1c02/lighthouse-ko-desktop.svg"></td>
  </tr>
</table>

| Device | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 | 1.53 s |
| Desktop | 100 | 100 | 100 | 100 | 0.52 s |

<!-- /lighthouse:ko -->

## License

This project uses the [Hydejack](https://hydejack.com/) theme.
