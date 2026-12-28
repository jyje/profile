---
layout: post
categories: posts
title: "Looking Back on Hyundai AutoEver DevTalk 2026: A Self-Improving Agent at Work"
tags:
  - achievements
  - hyundai-autoever
  - ai
description: >
  Looking back on my talk at DevTalk_AROUND 2026 at Hyundai AutoEver in August 2026: how I prepared, what I shared, what I could have done better, and what came after.
image:
  path: /assets/img/blog/hae-devtalk-2026.jpg
  width: 1600
  height: 900
  srcset:
    1600w: /assets/img/blog/hae-devtalk-2026.jpg
    800w: /assets/img/blog/hae-devtalk-2026@0,5x.jpg
    400w: /assets/img/blog/hae-devtalk-2026@0,25x.jpg
comments: true
---

* toc
{:toc .large-only}

Hello. On August 28, 2026, I had the opportunity to speak at the AX BP sharing session of **DevTalk_AROUND 2026**, an internal event at Hyundai AutoEver. Even though the preparation window was short, I put a lot of thought into it, so I'd like to look back on the whole process in my own way, from preparation to what came after.

```card
---
- title: Talk
  icon: icon-bubbles
  description: |
    A self-improving agent that raises productivity at work

    (Hermes Agent, LLM Wiki, H Chat)
- title: Preparation
  icon: icon-edit
  description: |
    Eight days starting August 20, 2026

    (Script shaped through interviews with AI)
- title: Format
  icon: icon-clipboard
  description: |
    20 minutes talk, 20 minutes Q&A

    (About 40 main slides, over 100 with appendix)
- title: Audience
  icon: icon-user-tie
  description: |
    Colleagues who have used a coding agent, but never for everyday work
---
```

This talk was a practical case introduction combining how to use [Hermes Agent](https://github.com/NousResearch/hermes-agent) effectively with ways to apply it inside the company. I prepared it with colleagues in mind who had already tried coding agents, yet had never handed everyday tasks like email or meeting notes over to one, aiming for a flow they could try without pressure.

## 1. Preparation: A Script Written with an Agent

I began putting the material together in earnest on August 20, eight days before the talk. Since the session was about Hermes Agent, I asked Hermes Agent to help with the first draft as well. I started by getting everything I wanted to say down in a document, structured it into a six-part script, and then moved it onto slides.

With 20 minutes for the talk and 20 for Q&A, the speaking slot turned out to be tighter than I expected. Even at 30 seconds per slide, 40 slides is about the upper limit. So I decided to gather plenty of material first and trim it down afterward. After drafting more than 100 slides including the appendix, I narrowed the main deck down to roughly 40 slides and moved the deeper details into the appendix.

To weave my actual experience into the script, I also ran **interviews with AI**. The AI asked questions for each section, I answered, and we refined the script based on my responses. Going through that back-and-forth helped me think clearly through a few core questions:

- Why I needed this tool in the first place
- What task I handed over first
- What single thing someone in the audience could try the very next morning at work

Because live demos can always run into surprises on stage, I prepared screenshots and screen recordings separately as a backup.

## 2. The Talk: A Self-Improving Agent at Work

### 2.1. Work That Repeats Every Day

Looking back, I was spending more than an hour every day on repetitive tasks. When I opened my inbox in the morning, around 30 notifications would be waiting, yet only three or four actually needed my attention. On top of that came writing meeting notes, maintaining work logs, and preparing reports day after day. Newsletters I meant to read would pile up until they expired two months later without ever being organized.

Of course, tools like Claude Code or Codex can handle this kind of work too. Still, building and maintaining every small workflow from scratch takes real time and effort. So I naturally ended up splitting the roles:

- **Software development:** Claude Code and Codex
- **Email, meeting notes, and knowledge base:** Hermes Agent

In the talk, I compared the difference to specialized pro athletes alongside a dedicated personal assistant who stays close and keeps everything organized.

### 2.2. Teaching a New Assistant

To use it in our work environment, I first connected **H Chat**, which is available internally, to Hermes Agent. Next, I had Hermes interview me first. I walked it through my role, ongoing projects, recurring tasks, principles to follow, and boundaries it must respect. It felt very much like onboarding a new teammate to how we work. Sharing a handful of concrete real-world examples made its responses noticeably sharper.

The context and records it gathers are stored steadily in a knowledge base called an **LLM wiki**, built alongside Obsidian. Original emails and meeting notes remain untouched, while the agent organizes summaries and decisions on top of them with citations. Once, when I asked about a related topic, Hermes surfaced a decision from a meeting a year earlier that I had completely forgotten. It doesn't catch everything every time, of course, but that single moment is what kept me using Hermes.

### 2.3. Using It Safely

Work documents almost always contain information that must never leave the company. For that reason, I shared an approach that replaces sensitive values such as names, customers, and API keys with aliases before anything reaches the model. The model only sees a sentence like `"Send SECRET_K2 to USER_Q7 and summarize the outage at ORG_M4."` It can follow the structure and relationships without ever seeing the real values, which remain in an isolated database and are restored only inside an approved local environment.

Needless to say, no masking setup is 100% foolproof. Detection rules need continuous refinement, and above all, actions that are hard to undo must always require explicit human approval:

- Sending emails
- Modifying JIRA or Confluence records
- Deleting files or changing permissions
- Running external commands

For anyone just getting started, I recommended picking **one low-risk, read-only task**. Simply sorting emails received since yesterday afternoon by priority is plenty. If you keep correcting the small mistakes for about a week, you'll find yourself with an assistant that understands your work surprisingly well.

## 3. The Day of the Talk: Gratitude and Regret

Seeing how warmly people responded to something I had prepared so earnestly made me genuinely grateful. That said, out of the three demos I prepared, I never got to show the one I had put the most care into, which still lingers as a regret.

I'm sincerely thankful to the leaders and teammates who supported the session, and to everyone who cheered me on. I also shared my reflection from that day on [LinkedIn](https://lnkd.in/p/gATazebH).

## 4. Looking Back: What Fell Short and Where to Go

Considering the short preparation window, I was able to pull together quite a lot of substance. The interviews with AI stood out as especially helpful, and looking back, I realized I had applied the exact same onboarding method I use with Hermes to preparing the talk itself. Of course, there were a few things I wish had gone better.

```card
---
- title: Clarify Through Interviews
  icon: icon-bubbles
  description: Using Q&A interviews with AI worked well for distilling the core message, just like onboarding Hermes.
- title: Lead with Key Demos
  icon: icon-rocket
  description: Within a tight time slot, I'll make sure the demo I most want to show comes first.
---
```

Next time I prepare a similar session, there are two things I want to keep in mind:

1. **Trim the scope more decisively for the time slot.**
   Trying to fit six parts into 20 minutes forced too much material into the appendix. Focusing on fewer core points from the start will make the message land much more clearly for listeners.
2. **Protect the demo I care about most.**
   Missing the demo I had put the most care into stayed with me afterward. Next time, I'll place the key showcase earlier so there is room to walk through it calmly.

## 5. After the Talk: Keep Using, Keep Sharing

The talk concluded as a case-sharing session, and afterward several colleagues reached out with follow-up questions. The setup was not adopted as a company system, though I continue to use Hermes in the same way for my own daily work.

Thankfully, another meaningful opportunity came along three months later. On December 4, I stepped onto an external conference stage for the first time at [DDD Seoul 2026](/en/posts/dddseoul-2026-raspberry-pi-ai-agent-team). Whereas DevTalk focused on how to work effectively with Hermes Agent, DDD Seoul shared a concrete example of putting those habits into practice through the agent team running in my personal homelab.

While writing up this retrospective, I also tried one small experiment. When a knowledge base is kept well, the next agent can pick up right from where you left off. With that in mind, every post on this blog is now available in AI-friendly [JSON](/en/posts/hae-devtalk-2026-self-improving-agent-at-work.json) and [Markdown](/en/posts/hae-devtalk-2026-self-improving-agent-at-work.md) formats as well, with the full directory listed in [llms.txt](/llms.txt). If you're short on time, feel free to ask your own assistant to read it for you 🤖.

I'll keep sharing what I learn hands-on and growing alongside my colleagues. Thank you for reading.
