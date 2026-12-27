---
layout: post
categories: posts
title: "DDD Seoul 2026 Talk: An AI Agent Team on a Raspberry Pi Kubernetes Cluster"
tags:
  - achievements
  - raspberrypi
  - kubernetes
  - ai
  - devops
description: >
  On December 4, 2026, I gave my first conference session at DDD Seoul 2026 about a hobby Raspberry Pi Kubernetes cluster and the AI agent team that runs on it.
image:
  path: /assets/img/blog/ddd-seoul-2026-logo-pi-hermes-upright.jpg
  width: 1600
  height: 900
  srcset:
    1600w: /assets/img/blog/ddd-seoul-2026-logo-pi-hermes-upright.jpg
    800w: /assets/img/blog/ddd-seoul-2026-logo-pi-hermes-upright@0,5x.jpg
    400w: /assets/img/blog/ddd-seoul-2026-logo-pi-hermes-upright@0,25x.jpg
comments: true
---

* toc
{:toc .large-only}

## Summary
- **Title**: **Growing a Raspberry Pi Kubernetes Cluster with GitHub Copilot, and Putting an AI Agent Team on Top** (translated from the Korean session title)
- **Event**: [DDD Seoul 2026](https://dddseoul.kr) ([speaker page](https://dddseoul.kr/speakers/jeayoungjeon), in Korean)
- **Date**: **Friday, December 4, 2026, 17:10 - 17:50**, last session of Track A
- **Venue**: Microsoft Korea, 13th floor (Gwanghwamun, Seoul)
- **Role**: **Session speaker (my first conference talk)**
    - **Homelab Infrastructure**
        - A four-node Raspberry Pi cluster, GitOps with Argo CD, and GitHub Actions runners for ARM64 builds
    - **AI Agent Team**
        - A lead, an infrastructure admin, a researcher, and a critic built on Hermes Agent, collaborating in Discord
    - **Open Source**
        - Introduced [hermes-agent-helm](https://github.com/jyje/hermes-agent-helm), a Helm chart for deploying agent teams, for the first time at a conference
- **Results: Turning a hobby project into a talk and an open-source project**
    - **Talk**
        - A 40-minute session, Q&A included, from homelab setup to running an agent team and applying it at work
    - **Open Source**
        - hermes-agent-helm had about 20 GitHub stars at the time of the talk
- **Skills**
    - Raspberry Pi
    - Kubernetes
    - Argo CD
    - GitHub Actions Runner Controller
    - Helm
    - Hermes Agent
    - GitHub Copilot
    - Discord


# Details

I talked about growing a hobby Raspberry Pi into a personal cluster that also helps with my work, and what I learned running an AI agent team on top of it. I wanted to leave the audience with one message: start small with AI and expand one step at a time, and it pays off.

![The Raspberry Pi cluster rack shown in the talk](/assets/img/blog/ddd-seoul-2026-rack-collage.jpg){:.lead width="800" loading="lazy"}
The Raspberry Pi cluster rack shown in the talk
{:.figcaption}

## 1. The Raspberry Pi Cluster and GitOps

It started as a gift from a former colleague and has grown to four nodes (two Raspberry Pi 4 and two Raspberry Pi 5). The configuration is public in [jyje/cluster](https://github.com/jyje/cluster).

- **Bootstrap**: I used to reinstall with scripts every time I reassembled the cluster. I replaced that with a bootstrap step and a Git repository. Secrets are encrypted with a cluster key before they go into the repository.
- **GitOps**: An Argo CD root app detects the other apps and deploys them, so one person can manage the whole thing.
- **Cooling**: One big fan in the middle is controlled by the temperature of the hottest node, using [pifanctl](https://github.com/jyje/pifanctl), which I wrote.
- **ARM64 builds**: I solved them by running GitHub Actions runners (ARC) inside the cluster. There are zero runners normally, and they scale up when needed.
- **Sharing work with GitHub Copilot**: Copilot drafts YAML and Helm charts and handles repetitive expansion. I focus on decisions, such as how environments are layered. I put in the initial setup by hand.

I first received cluster check-up reports through GitHub Actions. It started to feel like an abuse of CI, and the reports lacked insight, so an agent teammate now analyzes the cluster instead.

## 2. The AI Agent Team

In the age of AI, personal effort, judgment, and even writing code all cost something. So I delegate or automate whatever I can.

- **Start with one**: You do not need a team or a big system from the start. Start with one agent, and split roles once you see patterns in the work. I prefer a single leader: the first agent stays the leader, and I peel teammates off one at a time.
- **Why Hermes Agent**: It was the newest option when I chose it, around June 2026, and I needed a gateway to reach it from outside my home. It is open source, so I can customize it, and it works with cheap or free model providers. I picked Discord as the channel.
- **How it runs**: The agent prototypes, skills, and team roster are managed with a Helm chart and GitOps. Inference comes from external providers such as GitHub Copilot and OpenAI Codex.
- **Permissions by role**: I set permissions before I picked models. Hana, for example, only reads the state of the cluster and proposes infrastructure changes as pull requests instead of applying them.

| Name | Role | What they do |
|---|---|---|
| Henry | Lead | Splits requests, delegates to one member at a time, and gathers the results |
| Hana | Infrastructure admin | Checks the state of the Raspberry Pis and Kubernetes, and reviews code |
| Louis | Researcher | Finds and organizes information |
| Victoria | Critic | Points out risks and alternatives from a different angle |

Each member has a personal workspace and shares a common knowledge base that only the lead can edit. Using a model from a different family for the critic helped.

## 3. Open Source: hermes-agent-helm

Setting everything up by hand was tedious and the system prompts are huge, so I built a chart that deploys a whole team. It is based on the Hermes Agent Helm chart that [Sigrid Jin (Jin Hyung Park)](https://www.linkedin.com/in/sigridjineth/) built first, and they kindly allowed me to develop and promote it.

- It builds a resource-efficient team with just a Helm chart, no Operator needed.
- I kept the upstream Hermes skills as they are and only added a skill for collaboration between agents. By default, Hermes runs several personas in one process, and I wanted a team made of separate containers.

This talk was the first time I promoted the chart publicly.

## 4. Lessons Learned

- **Infinite loop**: Two agents replied to each other until they ran out of tokens. I fixed it by controlling the behavior in code with hooks.
- **Resource allocation**: About 150 containers run on low-spec hardware. Most have no limits, and I only capped the ones that use a lot of resources.
- **Exposure**: The public address gets a steady stream of sign-up and login attempts, so access control needed attention.

## 5. From Hobby to Work

The ingress, storage, and node-selection patterns I verified in the homelab are designed to move easily to commercial clouds such as AKS or to a private cloud inside a company. I showed this repository at work, proposed building the same way there, and started the actual work.

I summarized the practical benefits of GitOps in three points. There are no secret changes, it is easy to track what changed, and people can review each other's changes. It also gave me solid grounds to persuade people of a decision as an architect. If cloud cost is a concern, I suggested trying it on a mini PC.

## 6. Q&A

- **Does the lead keep waiting for the members' replies?** No. It hands the task off asynchronously and goes back to waiting. Members read the lead's knowledge base and report when they finish.
- **Is inference done with frontier models or self-hosted?** All external providers for now. I tried running Gemma on a Raspberry Pi early on, but the handoff quality of the team was low and it was too slow.
- **Is the whole system public?** Yes, as YAML in [jyje/cluster](https://github.com/jyje/cluster).
- **Can the sandbox also be built as infrastructure?** Yes, by applying security policies in the chart. I have not considered microVMs yet.

## 7. After the Talk

Since it was my first talk, there were many things I could have prepared and delivered better, and I was very nervous. Still, people asked a lot of questions and told me they enjoyed it, and I was happy all the way home.

- **Attendee comments**: Some said they wanted to try this as soon as they got home, and some said they could tell I was enjoying it.
- **What I would change**: A problem with the cluster on the day meant I used a captured Discord conversation from an earlier successful run instead of a live demo. The agent-team part ran long, so Q&A shrank to about four minutes. Next time I will make a successful recording the default and plan the timing again.
- **Thanks**: Thank you to the DDD Seoul organizers and sponsors for the opportunity, and to everyone who cheered me on.

Next, I plan to make the agent team more stable and, if I get the chance, build a private LLM team on GPUs. I will keep going with side projects, and I would like to try again at DDD Seoul 2027 with better content.

## Links

- [Hyundai AutoEver DevTalk 2026 talk: A Self-Improving Agent at Work](/en/posts/hae-devtalk-2026-self-improving-agent-at-work)
- [Speaker page (DDD Seoul 2026)](https://dddseoul.kr/speakers/jeayoungjeon)
- [LinkedIn post](https://www.linkedin.com/posts/jyje_dddseoul-dddseoul2026-microsoft-ugcPost-7535058964015665152-pxPG) (in Korean)
- [jyje/cluster](https://github.com/jyje/cluster), [jyje/hermes-agent-helm](https://github.com/jyje/hermes-agent-helm), [jyje/pifanctl](https://github.com/jyje/pifanctl)

I will add links to the slides and the recording here once they are ready to share.
