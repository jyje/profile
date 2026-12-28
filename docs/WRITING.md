# Writing posts

How the posts of this site are written, for people and for AI agents that help with them. The model for the
voice is the [2025 recap](../ko/posts/_posts/2026-02-22-recap-2025.md) and its
[English version](../en/posts/_posts/2026-02-22-recap-2025.md). Read it before writing.

## Voice and rhythm

- Speak to the reader in plain, polite, unhurried sentences. Korean uses `~했습니다`, `~하게 되었습니다`,
  `~할 수 있었습니다`, with occasional natural conversational closes when appropriate (such as `~해야죠`, `~니까요`,
  `~겠지요`).
- Write flowing reflective paragraphs (3 to 5 connected sentences) rather than choppy, disconnected one-liners.
  Connect cause, context, and reflection naturally (`~하면서`, `~하다 보니`, `다행히`, `기쁘게도`, `그래도`,
  `물론 약간의 아쉬운 점들이 있었습니다`).
- Short parenthetical asides are welcome when they add genuine context (like `(이후에 1인 다역을 해주어서 좋았다는
  피드백을 받았습니다)` in the 2025 recap).
- Open with a greeting and what the post looks back on. Korean: "안녕하세요. … 제 나름대로 회고를 해보려고 합니다."
- Say what was good, then what fell short, then what to do next. Thank the people who helped.
- Close with "읽어주셔서 감사합니다." or "Thank you for reading."
- One or two emojis in a post are enough. In `card` blocks, prefer Hydejack `icon: icon-...` icons over extra
  emojis, and verify each icon name exists in `assets/icomoon/style.css`.

### Rhythm check (avoid clipped AI prose)

- Clipped: `발표 8일 전에 시작했습니다. 첫 원고를 부탁했습니다. 100장을 만들었고 40장으로 줄였습니다. 나머지는 부록으로 옮겼습니다.`
- 2025 recap voice: `발표 8일 전인 8월 20일부터 본격적으로 자료를 만들기 시작했습니다. Hermes Agent를 소개하는 자리인 만큼 첫 원고 역시 Hermes Agent에게 부탁해 보았습니다. 우선 하고 싶은 이야기를 넉넉히 모아 부록까지 100장이 넘는 초안을 만든 뒤, 20분 안에 전할 핵심만 40장 정도로 추려내고 자세한 내용은 부록으로 옮겼습니다.`

## A recap of a talk or an event

Write an essay, not a list. Use short bullet lists only where enumerating concrete items (such as tools, team
members, or takeaways) helps the reader breathe. The order is the order in which it happened:

| Section | What it tells |
|---|---|
| Opening | The event, the date, and summary cards (a `card` block) |
| 1. 준비 과정 / Preparation | How the talk was made, and what was dropped |
| 2. 발표 내용 / The talk | What was said, in numbered parts (2.1, 2.2, 2.3) |
| 3. 발표하던 날 / The day | What happened on the day, including audience reactions and questions |
| 4. 후기 / Looking back | Summary takeaway `card` block, numbered reflection on what fell short, and where to go |
| 5. 그 이후 / After | What has changed since, and closing plans |

## What not to write

- Survey scores of a talk, in any form.
- Middle dots and em dashes. Use a comma, `and`, parentheses, or a new sentence.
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
