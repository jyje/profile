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
  My first conference talk was about a Raspberry Pi cluster I built as a hobby and the AI agent team on it. How I got ready for DDD Seoul 2026 in December 2026, what I said, how the day went, and what has changed since.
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

Late in the afternoon of Friday, December 4, 2026, I gave my first conference talk, on the 13th floor of Microsoft Korea in Gwanghwamun. It was the last session of Track A at [DDD Seoul 2026](https://dddseoul.kr), titled **Raspberry Pi Kubernetes raised with GitHub Copilot, and an AI agent team on top of it** (translated from Korean). This is the story from November, when I was reworking the proposal, to today, three weeks after the talk.

## Getting ready: an agent team that had names first

My first proposal held six stories. I wanted to cover GitOps, moving to the cloud, GitHub Copilot, CI/CD runners, a live demo, and an agent team. When I read it again in early November, I narrowed it down to what I could actually show on the day. Moving to the cloud became a short story near the end, and the cluster I work on at home every day and the agent team moved to the center.

At that point the agent team was a plan that I had to build and prove before the talk. I started with the names. Henry would lead, and Hana would look after the cluster. Victoria and Louis, first imagined as assistants for daily life and career, became the critic and the researcher as I built and used them over the next month.

I also collected the introductions of the other speakers and checked where our topics overlapped. Then I decided not to add any words that dressed me up, and to put the effort into the content itself.

## The talk: a cluster that began with a gift

It started with a Raspberry Pi, a gift from a former colleague. I bought more one at a time until four of them sat in a small rack on my desk, and about 150 containers now run in it. A board that cost about 100,000 won then costs three or four times as much now, so I might hesitate if I had to start again.

![The Raspberry Pi cluster rack from the talk](/assets/img/blog/ddd-seoul-2026-rack-collage.jpg){:.lead width="800" loading="lazy"}
The Raspberry Pi cluster rack from the talk. I took the photos while cleaning off the dust.
{:.figcaption}

Installing everything again each time I took the rack apart was tedious, so I moved all the settings into one [public repository](https://github.com/jyje/cluster). Argo CD watches it and deploys the rest. I left the first drafts of the YAML and Helm charts to GitHub Copilot, and concentrated on deciding the structure. A tight rack heats up quickly, so it also needed a fan. I wrote [pifanctl](https://github.com/jyje/pifanctl), which drives the fan by the hottest board, and that in turn had to be built on a Raspberry Pi. So I put GitHub Actions runners on the cluster too. It became a cluster that builds the programs it runs.

The agent team sits on top of that. It is one example of using Hermes Agent, tried out in my personal homelab. When I ask for something in Discord, Henry takes it, hands work to one member at a time, and answers with the results. Hana looks over the cluster with read-only access, and proposes any change as a pull request. Louis finds sources. Victoria reads with a skeptical eye, on a model from a different family, and points out what is missing. You do not need four from the start. I began with one, and split off a role whenever a pattern appeared.

Setting up a team by hand was tedious as well. The result is [hermes-agent-helm](https://github.com/jyje/hermes-agent-helm), an open source Helm chart that deploys a whole team. It started from a chart by [Sigrid Jin](https://www.linkedin.com/in/sigridjineth/), who gladly agreed to both the development and the promotion. I had never announced it, even as it gathered about twenty stars, so this talk was its first introduction.

I talked about failures too. The first two agents I made kept replying to each other until the tokens ran out. I added a hook, so that the code stops them.

What I most wanted to say came near the end. A setup you practice on a small scale can grow into a larger environment. If deployment, ingress, and storage follow common patterns, the same setup is easy to move to a cloud such as AKS. Every change stays in the repository, so I can quickly find what changed and when. This cluster is a personal project, and a practice ground that I am free to break.

## The day: a cluster in trouble since morning

I was still working on the cluster on the morning of the talk. At 9:42 I paused Airflow, Argo Workflows, and Open WebUI to make room, and around noon I reserved memory for Prometheus. I also gave Hana kubectl that morning. The commit times in the public repository still show how rushed I was.

The cluster acted up anyway, as if it knew what day it was. In the end I gave up the live demo and showed screenshots of a Discord conversation from a day when everything worked. I told the audience so from the stage.

It was the last session of a long day. I began by thanking people for staying, lucky draw or not. Then I asked who runs their own infrastructure or agents at home, and more hands went up than I expected. I was very nervous about my first talk, and those hands were a welcome sight.

Two people asked questions. One asked whether the leader keeps waiting for its members to answer. It does not: it hands over the work, forgets about it, and gets a report later. The other asked whether I host the models myself. I tried Gemma on the Raspberry Pi early on, but it was too slow, and the agents did not hand work over well enough, so I use external models for now. That person already had my repository open, and I could say that the whole setup is public there.

## Looking back on the preparation

I divided the time badly. A talk planned for 30 minutes took about 36, which left a little over four for questions. The agent team part at the front ran long, and I hurried through the later part, the one I most wanted to share. Next time that part goes first.

I will change how I prepare demos as well. A recording of a successful run will be the default, and a live demo will be a bonus when it works. I had learned this at DevTalk, where I could not show one of my demos, and learned it once more three months later.

Some people told me they wanted to go home and try it right away, and some said they could feel that I enjoyed it. It was a first talk with much to improve, and I was very happy on the way home. Thank you to the DDD Seoul organizers and sponsors, and to everyone who stayed to the end.

## Since then: this time, agents that were too quiet

The infinite loop got a sequel within three weeks. Hermes v1.0.0, which I added to the chart four days after the talk, has a guard that stops bots from replying to each other forever. I was glad to see it, but it was too strict for my team. Members ignored every handoff after the first one. On December 26 I [adjusted the limits for teams](https://github.com/jyje/hermes-agent-helm/pull/548). The first time I fixed agents that talked too much, and this time agents that were too quiet.

The chart was at 1.30.0 the day before the talk and reached 1.37.2 on December 27. I have set up Henry so that I can reach it from a phone app too. The cluster that troubled me on the day now backs up its databases outside, and I tested that the backups really restore.

The next goal is to make the agent team more stable. If I get the chance, I would like to buy a GPU and run a team on a private LLM. I hope to bring that story to DDD Seoul 2027.

If you want to build something similar, I suggest starting small. I started with one board that was a gift. The agent story I shared inside the company before this one is in [my DevTalk 2026 post](/en/posts/hae-devtalk-2026-self-improving-agent-at-work), and there is more about the talk on [the speaker page](https://dddseoul.kr/speakers/jeayoungjeon) and [LinkedIn](https://www.linkedin.com/posts/jyje_dddseoul-dddseoul2026-microsoft-ugcPost-7535058964015665152-pxPG). I will add links to the slides and the video here when they are ready to share.
