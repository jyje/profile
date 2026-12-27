# jyje-profile

## v1.2.0(2026-12-27)

### Minor Changes

- Publish the site as data for AI: each post as JSON and Markdown, the resume and portfolio as JSON, and a list of all of them in `/data/index.json`. `/llms.txt` now lists every post and data file.
- Add posts about the talks at DDD Seoul 2026 and Hyundai AutoEver DevTalk 2026, in Korean and English: the preparation, the talk, the day, and what has changed since.

### Patch Changes

- e23ae6c: Shorter work and education in the resume, with one line per organization. The details are in the portfolio.
- e23ae6c: Separate talks, open source, and reviews in the resume and portfolio, and show Korean labels for current positions.
- a05e577: Correct the yearly cloud savings of Widearth in the portfolio (150M KRW) and the expiry date in the KCNA post (October 22, 2027).
- a05e577: Plainer punctuation in the resume and portfolio: a bar between position and company, and commas and colons in place of middle dots and em dashes.
- da98f64: Plainer writing in the posts and on the home pages, without middle dots, em dashes, and stock phrases.

## v1.1.3(2026-12-25)

### Patch Changes

- c0c944d: Keep the text still on slow connections too: the font needed first is smaller, and the page waits for it for a moment.
- 3e59a33: Remove the location from the header of the resume, on the site and in the PDFs.
- f2a9b98: Remove the location from the introduction of the portfolio, on the site and in the PDFs.

## v1.1.2(2026-12-25)

### Patch Changes

- 87288a1: Keep the durations of current positions right on the site and in the PDFs, by building the site again twice a month.
- 15914c8: Stop publishing developer files, such as `AGENTS.md` and the design documents, on the site and in the sitemap.
- 2356fd3: Remove the two empty CV pages, `/profile/cv` and `/profile/ko/cv`.

## v1.1.1(2026-12-25)

### Patch Changes

- 3f3587f: Load the text faster and without movement: the site font is now one small file, down from up to 17.
- aff82f1: Use Korean company names throughout the Korean portfolio.

## v1.1.0(2026-12-25)

### Minor Changes

- 3f199ab: Redesign the resume and portfolio: a colour header band, one rounded card per section, icon badges, and a QR code to the site in the PDFs. Labels in the PDFs now sit in the centre of their capsules.
- 107d946: Remove the dark theme. The site always uses the light theme, whatever the system setting, and the toggle is gone from the navigation bar.
- b1ae69d: Give the site its own version, separate from the Hydejack theme version. The footer shows it with the release date, except on the resume and portfolio.

### Patch Changes

- 3f199ab: Move the last update date of the resume and portfolio to the lower right corner of the header, in small, light type.
- 06635bb: Show Hangul in Pretendard on every page and when printing from the browser. The font was downloaded but never applied.
