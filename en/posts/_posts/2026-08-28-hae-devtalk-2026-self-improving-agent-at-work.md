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

Hello. On August 28, 2026, I had the chance to speak at the AX BP sharing session of **DevTalk_AROUND 2026**, an internal event at Hyundai AutoEver. I'd like to look back on it in my own way, from the preparation to what came after.

```card
---
- title: Talk
  icon: icon-bubbles
  description: |
    A self-improving agent that raises productivity at work

    (Hermes Agent + LLM Wiki + H Chat)
- title: Preparation
  icon: icon-edit
  description: |
    Eight days from August 20, 2026

    (Script written through interviews with AI)
---
```

This talk introduced a case: how to use Hermes Agent well, plus how to use it inside the company. I prepared it for colleagues who had used a coding agent but had never given it everyday work such as mail and meeting notes.

## 1. Preparation: A Script Written with an Agent

I started on August 20, eight days before the talk. Since the talk was about Hermes Agent, I asked Hermes Agent for the first draft too. I put everything I wanted to say into a document first, wrote a script in six parts, and then moved it to slides.

With 20 minutes for the talk and 20 for questions, time was shorter than I thought. Even at 30 seconds a slide, 40 slides is the limit. So I decided to collect enough material first and trim it later. I made more than 100 slides with the appendix, and cut the main part down to about 40. The details moved to the appendix.

To put my own experience into the script, I also did **interviews with AI**. The AI asked questions for each part, I answered, and we revised the script with my answers. It helped me sort out, one by one, why I needed this tool, what I first asked it to do, and what the audience should try if they do only one thing the next day. A live demo can fail, so I prepared screenshots and recordings as well.

## 2. The Talk: A Self-Improving Agent at Work

### 2.1. Work That Repeats Every Day

I was spending more than an hour every day on repetitive work. When I arrive in the morning, about 30 notifications are waiting in my mailbox, and only three or four of them really matter. There are meeting notes to write, work logs to keep, and reports to make. Some newsletters piled up until they disappeared two months later.

Claude Code and Codex can do this work too, but building each function I need also costs time and money. So I ended up splitting the roles. Claude Code and Codex take software development, and Hermes Agent takes mail, meeting notes, and the knowledge base. In the talk, I compared them to professional athletes and a personal assistant.

### 2.2. Teaching a New Assistant

First, I connected H Chat, which we can use inside the company, to Hermes Agent. Then I let Hermes interview me. I told it about my role, my current projects, the work I repeat often, the principles to follow, and what it must not do. It is similar to explaining the job to a new employee. Giving real examples makes it more accurate.

What it learns goes into a knowledge base called an **LLM wiki**. The original mail and meeting notes stay as they are, and the agent organizes summaries and decisions with their sources. Once, when I asked about a similar topic, Hermes found a decision from a meeting a year earlier that I had forgotten. It doesn't always find things, but this experience is why I kept using Hermes.

### 2.3. Using It Safely

Work documents contain information that must not leave the company. So I introduced a way to replace names, customers, and API keys with aliases before anything is sent to the model. The model receives a sentence like "Send SECRET_K2 to USER_Q7 and summarize the outage at ORG_M4." It can understand the context but cannot know the real values. Those stay in an isolated database and are restored only in an approved local environment.

Of course, this is not 100% safe. The detection rules need constant improvement, and a person must approve anything hard to undo, such as sending mail, deleting files, or running external commands.

For those just starting, I recommended one read-only task. Sorting the mail since yesterday afternoon by importance is enough. If you keep correcting it for about a week, you'll have an assistant that knows you well.

## 3. The Day of the Talk: Gratitude and Regret

I was thankful for the good response to something I had worked hard on. However, of the three demos I prepared, I could not show the one I had put the most effort into. I still regret that.

I'm grateful to the leaders and teammates who supported the talk, and to everyone who cheered me on. I also left my thoughts from that day on [LinkedIn](https://lnkd.in/p/gATazebH).

## 4. Looking Back: What Fell Short and Where to Go

I was able to organize a lot of material in a short time. The interviews with AI helped in particular. I had used the same method I use to teach Hermes to prepare a talk.

There were things that fell short too. Fitting six parts into 20 minutes meant moving many stories to the appendix, and I missed the demo I most wanted to show. Next time, I'll take care of what I most want to show first.

## 5. After the Talk: Keep Using, Keep Sharing

The talk ended as the introduction of a case, and afterwards a few colleagues asked me questions. The case was not adopted as a company system. I still use Hermes for my own work in the same way.

And three months later, thankfully, I got another chance. On December 4, I gave my first conference talk outside the company at [DDD Seoul 2026](/en/posts/ddd-seoul-2026-raspberry-pi-ai-agent-team). If DevTalk was about how to use Hermes Agent well, DDD Seoul was about one example of putting it into practice: the agent team in my personal homelab project.

I also tried something small while writing this post. If a knowledge base is well kept, the next agent can start from it. So the posts on this blog now come as [JSON](/en/posts/hae-devtalk-2026-self-improving-agent-at-work.json) and [Markdown](/en/posts/hae-devtalk-2026-self-improving-agent-at-work.md) too, which AI can read easily. The full list is in [llms.txt](/llms.txt). If you're busy, feel free to ask your own assistant to read it for you 🤖.

I'll keep sharing what I learn and growing together with others. Thank you for reading.
