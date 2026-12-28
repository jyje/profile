---
layout: post
categories: posts
title: "Looking Back on DDD Seoul 2026: An AI Agent Team on Raspberry Pi Kubernetes"
tags:
  - achievements
  - raspberrypi
  - kubernetes
  - ai
  - devops
description: >
  Looking back on my first conference talk, at DDD Seoul 2026 in December 2026: how I prepared, what I shared, what I could have done better, and what came after.
image:
  path: /assets/img/blog/dddseoul-2026-hermes-agent-team.jpg
  width: 1600
  height: 900
  srcset:
    1600w: /assets/img/blog/dddseoul-2026-hermes-agent-team.jpg
    800w: /assets/img/blog/dddseoul-2026-hermes-agent-team@0,5x.jpg
    400w: /assets/img/blog/dddseoul-2026-hermes-agent-team@0,25x.jpg
comments: true
---

* toc
{:toc .large-only}

Hello. On December 4, 2026, I had the opportunity to speak at [DDD Seoul 2026](https://dddseoul.kr), held on the 13th floor of Microsoft Korea in Gwanghwamun. It was the very first external conference stage of my career. I was quite nervous, yet it turned out to be such an enjoyable experience that I'd like to look back on it in my own way, from preparation to what came after.

```card
---
- title: Talk
  icon: icon-bubbles
  description: |
    Raspberry Pi Kubernetes raised with GitHub Copilot, and an AI agent team on top of it

    (Last session of Track A, 40 minutes)
- title: Project
  icon: icon-kubernetes
  description: |
    A personal homelab built from four Raspberry Pis

    (Two Raspberry Pi 4s, two Pi 5s)
- title: Agent Team
  icon: icon-user-plus
  description: |
    A four-agent team on Discord

    (Henry, Hana, Louis, Victoria)
- title: Open Source
  icon: icon-github
  description: |
    hermes-agent-helm, pifanctl

    (GitOps, Argo CD, Hermes Agent)
---
```

Back in August, at an internal event called [DevTalk](/en/posts/hae-devtalk-2026-self-improving-agent-at-work), I introduced how to use Hermes Agent well. At DDD Seoul, I shared one concrete example of putting those habits into practice: the agent team running on my personal homelab project.

## 1. Preparation: My First Conference Talk

When I first wrote the proposal, I got a bit too ambitious. I packed six different topics into it: GitOps, moving to the cloud, GitHub Copilot, CI/CD runners, a live demo, and an agent team. Reading it back in early November, I gradually narrowed the scope down to what I could realistically show within the time limit. I decided to touch on cloud migration briefly near the end and put the main weight on running the cluster and the agent team.

To be honest, the agent team was still unfinished at that point. That meant starting preparation with a sizable piece of homework: building the team and proving it worked before the day of the talk. First I gave the four agents their names, **Henry, Hana, Louis, and Victoria**, and refined the setup by handing them roles one by one. Two of them, which I had originally imagined as assistants for daily life and career, naturally settled into the roles of critic and researcher as I actually used them.

Along the way, I also gathered and read through all the other speakers' session introductions. I wanted to check for any overlap with my topic and make sure my own talk was packed with solid, practical substance.

## 2. The Talk: Raspberry Pi and an Agent Team

### 2.1. A Cluster That Started as a Gift

It all started when a former colleague introduced me to the Raspberry Pi and gifted me one. That sparked my curiosity, and after picking them up one by one, it grew into a four-node cluster made of two Raspberry Pi 4s and two Raspberry Pi 5s, now running roughly 150 containers. Back then a single board cost around 100,000 KRW, though these days prices have climbed three or four times higher.

![The Raspberry Pi cluster rack from the talk](/assets/img/blog/dddseoul-2026-rack-collage.jpg){:.lead width="800" loading="lazy"}
The Raspberry Pi cluster rack from the talk. It had gathered a lot of dust, so I took the photos while cleaning it.
{:.figcaption}

Every time I took the cluster apart and put it back together, reinstalling everything from scratch was quite a hassle. So I gathered all the configuration into a single [GitHub repository](https://github.com/jyje/cluster) and moved to a **GitOps workflow** deployed automatically by Argo CD. I delegated the repetitive YAML and Helm chart first drafts to GitHub Copilot, which let me focus more on designing and deciding the overall structure.

Stacking several compact boards together also meant heat built up quickly, so cooling fans became essential. I wrote [pifanctl](https://github.com/jyje/pifanctl) to adjust the fan speed based on the hottest node, and deployed GitHub Actions runners directly on the cluster so it could build natively on Raspberry Pi hardware. Thanks to that, it gets fairly loud at home during the summer.

### 2.2. A Team of Four Agents

Running on top of this cluster is a four-agent team built with Hermes Agent. When I send a request in Discord, each agent steps in according to its role:

- **Henry (Leader):** Takes the request, delegates work to one member at a time, and brings the results together into a final answer.
- **Hana (Infrastructure):** Monitors the cluster with read-only permissions and proposes fixes as pull requests whenever something needs attention.
- **Louis (Researcher):** Looks up relevant material and organizes it with sources.
- **Victoria (Critic):** Runs on a model from a different family to point out gaps and offer a second perspective.

One point I emphasized in the talk is that you don't need to build a full team right from day one. I started with a single agent myself. It feels much more natural to start handing various tasks to one agent and split out roles once recurring patterns emerge.

Configuring each agent by hand was tedious in its own right, so I ended up creating [hermes-agent-helm](https://github.com/jyje/hermes-agent-helm), an open-source Helm chart for deploying an entire team cleanly. It started from a chart created by [Sigrid Jin](https://www.linkedin.com/in/sigridjineth/), who graciously gave permission to extend and share it. Even though I had never promoted it before, around 20 people had already starred the repository, and this DDD Seoul stage became its first official introduction.

### 2.3. Trial and Error, and What I Wanted to Say

Of course, things didn't go smoothly from the start. Early on, the first two agents I built politely kept replying back and forth to each other until all the tokens ran out. Prompting alone couldn't stop them, so I eventually added a hook to enforce the limit in code. Balancing resources across nearly 150 containers on modest hardware was also no easy feat.

Even so, going through those bumps firsthand in a small environment taught me a great deal. When deployment, ingress, and storage follow standard Kubernetes conventions, migrating later to a public cloud like AKS becomes straightforward as well. This cluster is my personal project and a sandbox I'm free to break whenever I want. I hoped the people listening would feel encouraged to start small too.

## 3. The Day of the Talk: A Cluster That Acted Up

I was still tuning the cluster right up until the morning of the talk. At 9:42 a.m., I paused Airflow, Argo Workflows, and Open WebUI to free up headroom, and around noon I reserved memory for Prometheus. Sure enough, though, the cluster decided to act up on the very day of the talk. I had no choice but to fall back from a live demo to screenshots of an earlier Discord conversation that had worked cleanly.

My session was the final slot of the day on Track A, from 17:10 to 17:50. I was genuinely touched that so many people stayed to listen even when they must have been tired after a full day of talks. When I asked who runs infrastructure or agents on their own at home, far more hands went up than I expected. I had been quite tense ahead of my first conference talk, so seeing those hands made me feel warmly welcomed and encouraged.

After the talk, audience members kindly asked several thoughtful questions:

- **Whether the leader blocks waiting for members:** I explained that it delegates work asynchronously and waits for members to report back once finished.
- **Whether I self-host the models:** I tried running Gemma on the Raspberry Pi early on, but it was too slow and struggled with reliable handoffs between agents, so I currently use external providers for all models.
- **Public setup, chart skills, and sandboxing:** The full YAML lives publicly in [jyje/cluster](https://github.com/jyje/cluster), the Helm chart preserves default Hermes skills while adding team collaboration skills, and sandboxing can be configured via security policies (I haven't explored microVMs yet).

Someone even opened my repository right there in the room during Q&A.

## 4. Looking Back: What Fell Short and Where to Go

Being my first external conference talk, looking back brings plenty of things I wish I had done better into focus.

```card
---
- title: Practice Timing
  icon: icon-history
  description: Rehearse the full pacing more carefully so the opening sections don't crowd out Q&A.
- title: Record Demos by Default
  icon: icon-terminal
  description: Keep a clean recording of a working run as the baseline, and treat live demos as a bonus.
---
```

Next time I step onto a stage, I plan to tighten up two things in particular:

1. **Practice timing and pacing much more carefully.**
   I had planned 30 minutes for the talk and 10 minutes for Q&A, but the agent team section ran long, stretching the talk to about 36 minutes and leaving only 4 minutes for questions. Having to rush through the closing slides was a real pity.
2. **Make a recorded demo the default.**
   Following DevTalk in August, once again I couldn't show every live demo I had prepared. Going forward, I'll prepare a reliable recording as the default and run a live demo only when there is comfortable room for it.

Even so, after the session, people came up to say they wanted to go home and try it right away, and that they could feel how much I was enjoying myself on stage. Hearing that made the trip home feel light and joyful. I'm truly grateful to the DDD Seoul organizers and sponsors for the opportunity, and to everyone who stayed until the very end. Thank you all for your hard work 🤝.

## 5. After the Talk: An Agent Team That Keeps Growing

In the weeks since the talk, both the agent team and the homelab cluster have continued to grow little by little. Four days after the event, I updated the chart to Hermes v1.0.0, which introduced a welcome new guard to prevent bots from replying to one another endlessly. It was the exact safeguard I had wished for during my earlier infinite loop. For my team setup, however, the default limit turned out to be too strict, causing members to stop answering from the second request onward. On December 26, I [adjusted the guard thresholds for team workflows](https://github.com/jyje/hermes-agent-helm/pull/548), and the next day I updated the Discord example configurations as well. At first the problem was that they talked too much, and this time it was that they wouldn't talk at all.

The `hermes-agent-helm` chart, which sat at 1.30.0 the day before the talk, reached 1.38.0 on December 28, followed by an update to the latest Hermes v1.1.2 image. Thankfully, the repository has also grown to 25 stars. I have configured Henry so I can reach it right from a phone app as well. Meanwhile, `pifanctl`, which manages the cooling fans, was updated to 1.7.1 with fixes to filter out brief fan speed reading spikes and deployed to the cluster.

I also strengthened the reliability of the cluster that had acted up on talk day. Across core services including Grafana, Open WebUI, LiteLLM, and Authentik, I moved database backups off-cluster and ran actual restore tests into temporary clusters to verify recovery. Open WebUI, which I had paused on the morning of the talk to free up headroom, was brought back up with two replicas on December 27. On top of that, I deployed [jyje/agent](https://github.com/jyje/agent), a full-stack agent template built with Deep Agents and LangGraph that I started after the talk, onto the homelab cluster and wired it up with Authentik sign-in and the in-cluster LiteLLM models.

Going forward, I'd like to make both the agent team and the homelab even more reliable. When the chance comes, I'd also love to pick up a GPU and build a team powered by a private LLM. Building on this year's experience, I'll keep preparing steadily and aim for DDD Seoul 2027 as well.

I also shared updates about the talk on [the speaker page](https://dddseoul.kr/speakers/jeayoungjeon) and [LinkedIn](https://www.linkedin.com/posts/jyje_dddseoul-dddseoul2026-microsoft-ugcPost-7535058964015665152-pxPG). I'll add the slides and video recording to this post once they are ready to share.

Thank you for reading.
