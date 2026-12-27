# Writing posts

How the posts of this site are written, for people and for AI agents that help with them. The model for the
voice is the [2025 recap](../ko/posts/_posts/2026-02-22-recap-2025.md) and its
[English version](../en/posts/_posts/2026-02-22-recap-2025.md). Read it before writing.

## Voice

- Speak to the reader in plain, polite sentences. Korean uses `~했습니다`, `~하게 되었습니다`, `~할 수 있었습니다`.
- Open with a greeting and what the post looks back on. Korean: "안녕하세요. … 제 나름대로 회고를 해보려고 합니다."
- Say what was good, then what fell short, then what to do next. Thank the people who helped.
- Close with "읽어주셔서 감사합니다." or "Thank you for reading."
- One or two emojis in a post are enough.

## A recap of a talk or an event

Write an essay, not a list. The order is the order in which it happened:

| Section | What it tells |
|---|---|
| Opening | The event, the date, and summary cards (a `card` block) |
| 1. 준비 과정 / Preparation | How the talk was made, and what was dropped |
| 2. 발표 내용 / The talk | What was said, in numbered parts (2.1, 2.2) |
| 3. 발표하던 날 / The day | What happened on the day |
| 4. 후기 / Looking back | What fell short and where to go |
| 5. 그 이후 / After | What has changed since |

## What not to write

- Survey scores of a talk, in any form.
- Middle dots and em dashes. Use a comma, `and`, or a new sentence.
- Praise of oneself, and phrases that only sound good. Avoid the pattern "A가 아니라 B" ("not A but B").
- Anything that did not happen. Check numbers, dates, and quotes against the records. A machine transcript of a
  talk is not proof: ask the author.
- Feelings or lessons that the author did not express. Ask, or leave them out.
- A personal project told as company work, or a case shown in a talk told as a company rollout.
- Internal information of a company or a customer, unless the author says that it is public.

## File names

`YYYY-MM-DD-<event>-<subject>.md`, in lower case, with the same name in `ko/posts/_posts/` and `en/posts/_posts/`.
The name without the date is the address of the post, so do not change it after the post is published.

| Case | In the file name | In the text |
|---|---|---|
| An event of an organization | The organization first: `hae-devtalk-2026-…` | 현대오토에버 DevTalk 2026 |
| DDD Seoul | One word: `dddseoul-2026-…` | DDD Seoul, or DDD 서울 |

Images of a post start with the same event name: `assets/img/blog/dddseoul-2026-….jpg`.

## Both languages and the data

- Write Korean and English together. They say the same things, and each reads naturally in its own language.
- Put the facts of an event in `_data/facts/<slug>.yml`, and change them together with the post. See
  [AI-DATA.md](AI-DATA.md).

## Before a pull request

```bash
npm run build                                   # also adds new characters to the web font
JEKYLL_ENV=production bundle exec jekyll build
npm run check:data
grep -nE "·|—" ko/posts/_posts/<file> en/posts/_posts/<file>
```

The last command must print nothing. Then read both pages in a browser, on a wide screen and on a phone.
