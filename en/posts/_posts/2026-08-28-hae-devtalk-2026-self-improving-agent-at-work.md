---
layout: post
categories: posts
title: "Hyundai AutoEver DevTalk 2026 Talk: A Self-Improving Agent at Work"
tags:
  - achievements
  - hyundai-autoever
  - ai
description: >
  On August 28, 2026 I spoke at DevTalk_AROUND 2026, an internal event at Hyundai AutoEver, about connecting Hermes Agent, an LLM wiki, and H Chat, and using them safely at work.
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

## Summary
- **Title**: **A Self-Improving Agent That Raises Productivity at Work: Hermes Agent + LLM Wiki + H Chat** (translated from Korean)
- **Event**: DevTalk_AROUND 2026 at Hyundai AutoEver, an internal session for sharing AI best practices
- **Date**: **Friday, August 28, 2026**
- **Role**: **Speaker**
    - **Self-Improving Agent**
        - Connected the open-source Hermes Agent to H Chat, Hyundai AutoEver's AI service for work
    - **Knowledge Base**
        - Kept mail, meeting notes, and project information in an LLM wiki
    - **Safe Use**
        - Masking of sensitive data, and user approval for actions that reach the outside
- **Skills**
    - Hermes Agent
    - H Chat
    - LLM Wiki
    - Obsidian
    - Claude Code
    - Codex


# Details

I shared with colleagues what I had learned about AI tools while working on AI projects at the company. I prepared it for people who had used coding agents but had not yet given an agent their everyday work. This post covers the flow of the talk and leaves out the settings of internal systems.

## 1. More Than an Hour of Repetitive Work a Day

I spent more than an hour a day on internal notifications, meeting notes, work logs, and reports. About 30 notifications waited in my inbox each morning, and only three or four of them really mattered.

So I split the work between agents.

- **Claude Code and Codex**: for software development that needs the best performance. They are like professional athletes.
- **Hermes Agent**: for mail, schedules, meeting notes, and the knowledge base. It is like a close assistant.

When something needs to be built, Hermes gathers the meeting notes and work logs into a brief, and Claude Code or Codex implements it from that document. The results and decisions go back into the knowledge base.

## 2. Connect It to H Chat and Teach It Like a New Assistant

First, set H Chat as the model provider for Hermes and make one successful model call. Then let Hermes interview you. It is a lot like explaining your work to a new assistant.

1. Your job and main role
2. Your current projects
3. Tasks you repeat often
4. The tools and systems you use
5. Work principles to remember
6. What it must not access or run
7. The formats you prefer for reports and dashboards

One or two real examples of your work give better results than abstract answers. The answers are kept as memory and instruction files, and a person reviews them for sensitive data and limits.

## 3. Build Knowledge in an LLM Wiki

An LLM wiki is a knowledge base where the agent organizes concepts, relations, and decisions when a source arrives. You no longer have to search through mail and meeting notes for every question.

- **Raw**: keeps mail, meeting notes, and documents as they arrived.
- **Wiki**: holds summaries and judgments, with links to the sources.
- **Schema**: the rules the agent reads first.

People follow links and graphs in Obsidian, and the agent reads the same files in a fixed order. Because I kept meeting notes this way, Hermes once found a decision from a meeting a year earlier that I had forgotten.

## 4. Mask Sensitive Data Before Inference

Work documents contain information that must not leave the company. So names, customers, and keys are replaced with aliases before anything is sent to the model. This is a made-up example from the talk, translated from Korean.

- **Before**: Send the API_KEY to Jeayoung Jeon and summarize the outage at customer A.
- **After**: Send SECRET_K2 to USER_Q7 and summarize the outage at ORG_M4.

The model understands the context but never sees the real values. They stay in an isolated database and are restored only in an approved local environment. I built these hooks and skills with the help of Hermes, which can improve its own skills.

This is not 100% safe. The detection rules need constant work, and the seed that generates the aliases has to be rotated. That is why these four actions always ask the user for approval.

- Sending mail
- Changing JIRA or Confluence
- Deleting files or changing permissions
- Running external commands

## 5. Start Today With One Read-Only Task

For people who are just starting, I suggested one task that only reads, such as sorting the mail since yesterday afternoon by importance. It helps if you can compare the result with the originals within five minutes. After about a week of correcting its mistakes, it gets closer to an assistant that knows you well.

For teams, I proposed that the agent submit wiki changes as merge requests and that a person check the sources and approve them. Models and agents may change, but a knowledge base with sources and decisions stays as the starting point for the next agent.

## 6. After the Talk

I put a lot of work into the material, and I was grateful for the warm response. I had prepared three demos and could not show the one I had worked on the most, which I regret. If I get another chance, I would like to come back with a better topic.

Thank you to the leaders and the team who supported me, and to the colleagues who cheered me on.

In December of the same year, I spoke at DDD Seoul 2026 about running a team of Hermes agents on my Raspberry Pi cluster at home.

## Links

- [DDD Seoul 2026 Talk: An AI Agent Team on a Raspberry Pi Kubernetes Cluster](/en/posts/ddd-seoul-2026-raspberry-pi-ai-agent-team)
- [LinkedIn post](https://lnkd.in/p/gATazebH) (in Korean)
- [Hermes Agent](https://github.com/NousResearch/hermes-agent), [jyje/hermes-agent-helm](https://github.com/jyje/hermes-agent-helm)
