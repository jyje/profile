---
layout: post
categories: posts
title: "Hyundai AutoEver DevTalk 2026 Talk: A Self-Improving Agent at Work"
tags:
  - achievements
  - hyundai-autoever
  - ai
description: >
  In August 2026 I spoke at DevTalk_AROUND 2026, an internal event at Hyundai AutoEver, about connecting Hermes Agent to an LLM wiki and using it safely at work.
image:
  path: /assets/img/blog/devtalk-2026.jpg
  width: 1600
  height: 900
  srcset:
    1600w: /assets/img/blog/devtalk-2026.jpg
    800w: /assets/img/blog/devtalk-2026@0,5x.jpg
    400w: /assets/img/blog/devtalk-2026@0,25x.jpg
comments: true
---

* toc
{:toc .large-only}

## Summary
- **Title**: **A Self-Improving Agent That Raises Productivity at Work** (translated from Korean)
- **Event**: DevTalk_AROUND 2026 at Hyundai AutoEver, an internal session for sharing AI best practices
- **Date**: **August 2026**
- **Role**: **Speaker**
    - **Self-Improving Agent**
        - Using Hermes Agent, an open-source agent that drew a lot of attention this year, with the company's internal LLM
    - **Knowledge Base**
        - An LLM wiki that the agent reads and updates
    - **Safe Use**
        - Hooks and skills that mask sensitive data before inference
- **Skills**
    - Hermes Agent
    - LLM Wiki
    - Obsidian


# Details

I shared with colleagues what I had learned about AI tools while working on AI projects at the company. The topic was how to connect Hermes Agent to a knowledge base and use it at work. I paid the most attention to using it safely inside the company.

This was an internal event, so this post covers only what I can share in public. The slides are not available.

## 1. Teach It Like a New Colleague

Hermes Agent keeps what it learns from conversations as memory and skills. That made onboarding more important than installation.

1. **Connect**: Set the company's internal LLM as the model provider.
2. **Interview**: Explain your work and how you do it over several rounds of questions and answers. It is a lot like teaching a new colleague.
3. **Use**: Start with work notes and tasks you repeat every day.

If you are new to it, I suggest installing it, doing a short interview, and using it for work notes for about a week. It gradually becomes an assistant that knows you well.

## 2. Build Knowledge in an LLM Wiki

An LLM wiki is a knowledge base where the agent reads source material, such as meeting notes, and keeps it organized. I manage mine with Obsidian. The agent reads the wiki again for the next task, so I repeat myself less.

For a team, I think it works best to keep the wiki in Git and have a person approve the agent's changes through merge requests.

## 3. Mask Sensitive Data Before Inference

Work documents contain information that must not leave the company. So I made the agent mask it before anything is sent to the model.

- **Hooks and skills**: Hermes can improve its own skills. I used that to develop hooks and skills that find patterns of sensitive data and mask them.
- **Isolated database**: The sensitive values are kept in a separate database. The model receives masked values, and the original values are restored in its answer.
- **Growing with the wiki**: As the LLM wiki grows, so does the list of what to mask.

This is not 100% safe. The detection rules need constant work, and the seed that generates the masked values has to be rotated.

## 4. After the Talk

I put a lot of work into the material, and I was grateful for the warm response. I had prepared three demos and could not show the one I had worked on the most, which I regret. If I get another chance, I would like to come back with a better topic.

Thank you to the leaders and the team who supported me, and to the colleagues who cheered me on.

In December of the same year, I spoke at DDD Seoul 2026 about running a team of Hermes agents on my Raspberry Pi cluster at home.

## Links

- [DDD Seoul 2026 Talk: An AI Agent Team on a Raspberry Pi Kubernetes Cluster](/en/posts/ddd-seoul-2026-raspberry-pi-ai-agent-team)
- [LinkedIn post](https://lnkd.in/p/gATazebH) (in Korean)
- [Hermes Agent](https://github.com/NousResearch/hermes-agent), [jyje/hermes-agent-helm](https://github.com/jyje/hermes-agent-helm)
