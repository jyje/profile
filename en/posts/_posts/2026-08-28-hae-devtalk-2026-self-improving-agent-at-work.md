---
layout: post
categories: posts
title: "Looking Back on Hyundai AutoEver DevTalk 2026: A Self-Improving Agent at Work"
tags:
  - achievements
  - hyundai-autoever
  - ai
description: >
  I prepared a talk about an agent together with that agent. How I got ready for DevTalk_AROUND 2026 at Hyundai AutoEver in August 2026, what I said, how the day went, and what has changed since.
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

On August 28, 2026, I spoke at the AX BP sharing session of DevTalk_AROUND 2026, an internal event at Hyundai AutoEver. The title was **A self-improving agent that raises productivity at work: Hermes Agent + LLM Wiki + H Chat** (translated from Korean). It was a case talk: how to use Hermes Agent well, plus how to use it inside the company. I had one kind of listener in mind: a colleague who has used a coding agent, but has never handed it everyday work such as mail and meeting notes. This is the story from my first note to today, four months later.

## Getting ready: writing an agent talk with an agent

I wrote the first note on August 20, eight days before the talk. It was addressed to Hermes Agent. "I need to make material that introduces how to install and use Hermes Agent in our company environment." In other words, I began by asking Hermes to draft a talk about Hermes.

The text came first and the slides later. I wrote down everything I wanted to say as a document, then a script for six parts, and only then went back to the slides. The talk was 20 minutes, with another 20 for questions. Even at 30 seconds a slide, that is 40 slides at most. So I decided to collect everything first and cut later. With the appendix the deck grew past 100 slides, and the main part came down to about 40.

What helped most was being interviewed. The AI asked me questions for each part, and I revised the script with my answers. Why did I need this tool? What was the first job I gave it? If the audience does only one thing the next day, what should it be? When a draft contained a sentence that only posed an abstract question, I asked for it to be removed. Such lines sound good and leave the listener with nothing.

A live demo can always fail, so I also prepared screenshots and recordings. One thing still did not go to plan, and I will come to that.

## The talk: training a new assistant

The story started with my mornings. When I get to work, about 30 notifications are waiting in my mailbox, and three or four of them matter. Add meeting notes, work logs, and reports, and repetitive work took more than an hour every day. Newsletters piled up until they were deleted two months later.

To give this work to Claude Code or Codex, which I use for development, I would have had to build each function myself. So I split the roles. In the talk I compared those two to professional athletes, and Hermes Agent to a personal assistant. The assistant gathers meeting notes and work logs into a brief, the athlete takes it and builds, and the results and decisions go back into the knowledge base.

Bringing in an assistant is much like working with a new colleague. First I connected H Chat, the AI service we use at work, as the model. Then I let Hermes interview me. It asks about my role, my current projects, the work I repeat, the principles to keep, and the things it must not touch. One or two real examples make the result far more accurate. My answers stay as memory and working instructions, and a person reads them once more to take out anything sensitive.

What it learns goes into an LLM wiki. Mail and meeting notes stay as they arrived, and the agent keeps summaries and decisions on top of them, with their sources. Once I asked about a topic that felt familiar, and Hermes brought back a decision from a meeting a year earlier. I had forgotten it. It does not find something every time, but that moment is why I kept using Hermes.

To use an agent at work, it has to be safe. Work documents contain information that must not leave the company, so I showed a way to replace names, customers, and keys with aliases before anything reaches the model. The model receives a sentence like "Send SECRET_K2 to USER_Q7 and summarize the outage at ORG_M4." It understands how the parts relate, but not the real values. Those stay in an isolated database and are restored only in an approved local environment. This is not 100% safe either. The detection rules need constant care, and sending mail, changing JIRA, deleting files, and running external commands always need a person's approval.

I closed by suggesting just one thing to try the next day. A single read-only task is enough, such as sorting the mail since yesterday afternoon by importance. You can check the result against the originals in five minutes, and after a week of corrections you have an assistant that knows you fairly well.

## The day: the demo I could not show

I had prepared three demos, and I could not show the one I had worked on the most. I still regret it.

Even so, the audience responded warmly to material I had prepared with care. That day I wrote on [LinkedIn](https://lnkd.in/p/gATazebH) that, given another chance, I would like to share insights on an even better topic. Thank you again to the leaders and the team who supported me, and to the colleagues who cheered me on.

## Looking back on the preparation

Writing the text first was a good choice. When I had to decide what to keep out of more than 100 slides, the script was the yardstick. I would also use the interview again. It is the same method I recommended for training an agent, applied to preparing a talk, and my own experience came out much more easily than in front of an empty page.

The regret came from wanting too much. Fitting six parts into 20 minutes sent many stories to the appendix. Next time I will choose the one demo I most want to show, and arrange the rest around it.

## Since then: from a method to an example

The talk ended as the introduction of a case, and a few colleagues came to me with questions afterwards. The case did not become a company system. I still use Hermes for my own work in the way I described.

"Another chance" came sooner than I expected. On December 4, three months later, I stood on a conference stage outside the company for the first time, at [DDD Seoul 2026](/en/posts/ddd-seoul-2026-raspberry-pi-ai-agent-team). DevTalk was about how to use Hermes Agent well. DDD Seoul was about one example of putting that into practice: the agent team in my personal homelab project.

Near the end of DevTalk I said that models and agents may change, but a knowledge base with its sources and decisions remains the starting point for the next agent. I have now applied the same idea to this blog. Every post is also published as [JSON](/en/posts/hae-devtalk-2026-self-improving-agent-at-work.json) and [Markdown](/en/posts/hae-devtalk-2026-self-improving-agent-at-work.md) that AI can read easily. The facts told here as a story, such as the date, the demos, and the lessons, are listed there as fields. The full list is in [llms.txt](/llms.txt), so feel free to let your own agent read it.
