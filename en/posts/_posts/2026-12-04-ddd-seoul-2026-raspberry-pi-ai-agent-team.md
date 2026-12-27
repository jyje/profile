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

Hello. On December 4, 2026, I had the chance to speak at [DDD Seoul 2026](https://dddseoul.kr), held at Microsoft Korea in Gwanghwamun. It was my first conference talk. I'd like to look back on it in my own way, from the preparation to what came after.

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
    A personal homelab of four Raspberry Pis

    (GitOps, Hermes Agent)
---
```

In August, at an internal event called [DevTalk](/en/posts/hae-devtalk-2026-self-improving-agent-at-work), I introduced how to use Hermes Agent well. This time I introduced one example of putting that into practice: the agent team in my personal homelab project.

## 1. Preparation: My First Conference Talk

I wanted too much when I first wrote the proposal. It held six stories: GitOps, moving to the cloud, GitHub Copilot, CI/CD runners, a live demo, and an agent team. Reading it again in early November, I narrowed it down to what I could realistically show. Moving to the cloud became a short part near the end, and I decided to focus on the cluster and the agent team.

In fact, the agent team was not finished at that point. It was homework: I had to build it and prove it before the talk. First I named the four agents Henry, Hana, Louis, and Victoria, then gave them roles one by one and refined them. The two I had first thought of as assistants for daily life and career became the critic and the researcher.

I also collected and read the introductions of all the other speakers. I checked where our topics overlapped, and decided to put my effort into solid content.

## 2. The Talk: Raspberry Pi and an Agent Team

### 2.1. A Cluster That Started as a Gift

A former colleague introduced me to the Raspberry Pi and gave me one as a gift. That was the start. I bought more one at a time, and it became a cluster of four. It now runs about 150 containers. One board cost about 100,000 won back then, and it costs three or four times that now.

![The Raspberry Pi cluster rack from the talk](/assets/img/blog/ddd-seoul-2026-rack-collage.jpg){:.lead width="800" loading="lazy"}
The Raspberry Pi cluster rack from the talk. It had gathered a lot of dust, so I took the photos while cleaning it.
{:.figcaption}

Installing everything again each time I took the cluster apart was quite a hassle. So I gathered all the settings in one [GitHub repository](https://github.com/jyje/cluster) and moved to GitOps, where Argo CD deploys them automatically. I left the first drafts of the YAML and Helm charts to GitHub Copilot, and could focus on deciding the structure.

A Raspberry Pi heats up quickly, so I needed a cooling fan too. I made [pifanctl](https://github.com/jyje/pifanctl), which adjusts the fan to the hottest node, and put GitHub Actions runners on the cluster to build it on a Raspberry Pi. In summer it gets rather noisy at home.

### 2.2. A Team of Four Agents

On this cluster there is an agent team made with Hermes Agent. When I ask for something on Discord, the leader **Henry** gives work to the members one at a time and gathers the results into an answer. **Hana** looks over the cluster with read-only access and proposes fixes as pull requests. **Louis** does research, and **Victoria** gives criticism from a different point of view.

You don't need to build a team from the start. I started with one agent too. I recommended giving it various tasks, and splitting the roles when a pattern appears.

Setting up a team piece by piece was also a hassle, so I ended up making [hermes-agent-helm](https://github.com/jyje/hermes-agent-helm), an open source Helm chart that deploys a whole team. It is based on a chart that [Sigrid Jin](https://www.linkedin.com/in/sigridjineth/) made first, and I'm thankful for the kind permission to develop and promote it. I had never promoted it, yet about 20 people had given it a star. This talk was its first introduction.

### 2.3. Trial and Error, and What I Wanted to Say

There was trial and error too. The first two agents I made kept replying to each other until they used up all the tokens. Words didn't solve it, so I added a hook to control it in code. Sharing resources was also hard, with so many containers on low-spec hardware.

Even so, going through it myself in a small environment taught me a lot. If deployment, ingress, and storage follow common patterns, moving to a cloud such as AKS is easy too. This cluster is my personal project, and a practice ground I'm free to break. I hoped the people listening would start small as well.

## 3. The Day of the Talk: A Cluster That Acted Up

I was still working on the cluster until the morning of the talk. At 9:42 I paused Airflow, Argo Workflows, and Open WebUI to free up resources, and around noon I reserved memory for Prometheus. But sure enough, the cluster acted up on the day of the talk. I had no choice but to show screenshots of a Discord conversation that had worked before, instead of a live demo.

Mine was the last session of the day. I was truly grateful that people stayed even though they must have been tired. I asked who runs infrastructure or agents at home or on their own, and more people raised their hands than I expected. I was very nervous about my first talk, but I was so glad to see them.

Two people asked questions. One wondered whether the leader keeps waiting for the members to answer, and I explained that it hands over the work, forgets about it, and receives a report later. I was also asked whether I host the models myself. I tried Gemma on the Raspberry Pi early on, but it was too slow and not good enough at passing work between members, so I now use external models. Someone had even opened my repository right there.

## 4. Looking Back: What Fell Short and Where to Go

As a first talk, it had many shortcomings. I had planned 30 minutes, but it ran to about 36, and there were only about 4 minutes left for questions. The agent team part at the front ran long, so I had to hurry through the rest. Next time, I'll practice my timing more.

The demo fell short too. After DevTalk, once again I could not show everything I had prepared. Next time, I'll prepare a recording of a successful run as the default, and show a live demo when there is room for it.

Still, I heard from people who wanted to go home and try it right away, and from people who could feel that I was enjoying it. I was very happy on the way home. I'm grateful to the DDD Seoul organizers and sponsors who gave me this opportunity, and to everyone who stayed until the end. Thank you all for your hard work 🤝.

## 5. After the Talk: An Agent Team That Keeps Growing

The agent team has kept changing in the three weeks since the talk. Four days after it, I added Hermes v1.0.0 to the chart, and it came with a new guard that stops bots from replying to each other endlessly. It was a welcome feature that prevents the infinite loop I had gone through. But it was too strict for my team, and members stopped answering from the second request on. On December 26, I [adjusted the limits for teams](https://github.com/jyje/hermes-agent-helm/pull/548). At first the problem was that they talked too much, and this time the problem was that they didn't talk.

The chart was at 1.30.0 the day before the talk, and reached 1.37.2 on December 27. I also set up Henry so that I can call it from a phone app. The cluster that acted up on the day now backs up its databases outside, and I tested that they can be restored.

From here, I want to make the agent team more stable. If I get the chance, I'd like to buy a GPU and build a team that runs on a private LLM. I'll keep preparing and take on DDD Seoul 2027 as well.

I also shared the news of the talk on [the speaker page](https://dddseoul.kr/speakers/jeayoungjeon) and [LinkedIn](https://www.linkedin.com/posts/jyje_dddseoul-dddseoul2026-microsoft-ugcPost-7535058964015665152-pxPG). I'll add the slides and the video to this post when they are ready to share.

Thank you for reading.
