# Roadmap

Released changes are in [CHANGELOG.md](../CHANGELOG.md). Pending ones are in [.changeset](../.changeset).

## v1.2.0

| # | Step | Done when | Status |
|---|---|---|---|
| 1 | Plainer writing | No middle dots or em dashes in the posts, home pages, resume, and portfolio, and no stock phrases in the posts | Done |
| 2 | Correct two facts | The Widearth savings and the KCNA expiry date are the same everywhere | Done |
| 3 | Shorter resume | Work and education take one line per organization, and the details are in the portfolio | Done |
| 4 | Clearer activities | Talks, open source, and reviews are separate groups with dates, in the resume and portfolio | Done |
| 5 | Talk write-ups | Essays about DDD Seoul 2026 and DevTalk 2026 in Korean and English | Done |
| 6 | The site as data | Each post, the resume, and the portfolio can be read as JSON, and `/llms.txt` leads to all of it ([AI-DATA.md](AI-DATA.md)) | Done |

## v1.1.3

| # | Step | Done when | Status |
|---|---|---|---|
| 1 | Keep the text still when the font is late | No visible movement on the home pages with a slow mobile connection, or with a font that is 0.3 s late | Done |
| 2 | Remove the location from the resume and portfolio | Neither names a city or country of residence, on screen or in the PDFs | Done |

## v1.1.2

| # | Step | Done when | Status |
|---|---|---|---|
| 1 | Keep developer files off the site | `AGENTS.md`, `docs`, and the build settings are neither published nor in the sitemap | Done |
| 2 | Keep the durations of current positions right | The site is built again on day 1 and day 24 of each month | Done |
| 3 | Remove the empty CV pages | `/profile/cv` and `/profile/ko/cv` are gone from the site and the sitemap | Done |

## v1.1.1

| # | Step | Done when | Status |
|---|---|---|---|
| 1 | Stop the text from moving while the font loads | Lighthouse performance is back to 99 or more on the home pages | Done |
| 2 | Use Korean company names in the Korean portfolio | Work and Projects use the same names | Done |

## v1.1.0

The first release with a version of its own.

| # | Step | Done when | Status |
|---|---|---|---|
| 1 | Redesign the resume and portfolio | Merged and deployed (#212) | Done |
| 2 | Remove the dark theme | No toggle, style, script, or setting is left, and the light theme looks the same as before | Done |
| 3 | Move the last update date | Small and faint, lower right corner of the header, on screen and in the PDFs | Done |
| 4 | Separate the site version from the theme version | `package.json` holds the site version; bundle names keep the Hydejack version | Done |
| 5 | Manage changes with Changesets | One command turns the changesets into a version, a changelog entry, and a date | Done |
| 6 | Fix the Hangul font | Pretendard is in use on screen, in print, and in the PDFs, with or without a local copy | Done |
| 7 | Publish the release | The deployment of `main` creates the GitHub release `v1.1.0(YYYY-MM-DD)` | Done |

## Decisions

- **Starting point**: the site had no version. It is counted as 1.0.0 before this release.
- **Tags**: `site-vX.Y.Z`. The repository still has the tags of Hyde and Hydejack, `v1.0.0` to `v9.2.1`,
  and `v1.1.0` is one of them (2013).
- **Label**: `vX.Y.Z(YYYY-MM-DD)`, with the date in Korean time.
- **Resume and portfolio**: never show the site version, on screen or in the PDFs. They show their own
  update date.
