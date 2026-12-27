# The site as data

People read the pages. AI agents and scripts can read the same content as data.

| Address | Content |
|---|---|
| `/llms.txt` | Where to start: the main links, the data files, and every post |
| `/data/index.json` | Every document with its language, date, tags, and addresses |
| `/ko/posts/<slug>.json`, `/en/posts/<slug>.json` | A post: metadata, `facts`, and the text by section |
| `/ko/posts/<slug>.md`, `/en/posts/<slug>.md` | The same post as plain Markdown |
| `/ko/resume.json`, `/ko/portfolio.json`, and the same in `/en/` | The resume and portfolio |

The rule for the addresses is one: add `.json`, or `.md` for a post, to the address of the page. Each page also
links to its data in the `<head>`, and each post below the text.

## How it is made

`_plugins/ai_data.rb` writes the files during the Jekyll build, from the posts and from `_data`. Nothing is
copied by hand, so the data cannot differ from the pages. `npm run check:data` checks the result.

## Facts

A post can be an essay and still have its facts in one place. Put them in `_data/facts/<slug>.yml`, with the same
slug as the post. Both languages use the same file: a value with only the keys `ko` and `en` is a translation.

- The facts say nothing that the post could not say. The data is as public as the page.
- No survey scores.
- `since_then` is the list of what changed after the event. Add to it when the post gets an update.

## What is left out

- The resume and portfolio have no location, the same as on the page.
- `schema_version` in each file goes up when a field changes its meaning or goes away.
