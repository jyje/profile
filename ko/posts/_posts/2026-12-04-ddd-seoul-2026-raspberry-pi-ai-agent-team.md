---
layout: post
categories: posts
title: "DDD Seoul 2026 발표: 라즈베리파이 쿠버네티스 위의 AI 에이전트 팀"
tags:
  - achievements
  - raspberrypi
  - kubernetes
  - ai
  - devops
description: >
  2026년 12월 4일 DDD Seoul 2026에서 취미로 키운 라즈베리파이 쿠버네티스와 그 위에서 일하는 AI 에이전트 팀을 주제로 첫 세션 발표를 했습니다.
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

## 요약
- **제목**: **GitHub Copilot과 함께 키운 라즈베리파이 쿠버네티스, 그 위에 AI 에이전트 팀을 올리기**
- **행사**: [DDD Seoul 2026](https://dddseoul.kr) ([발표자 소개](https://dddseoul.kr/speakers/jeayoungjeon))
- **일시**: **2026년 12월 4일(금) 17:10 – 17:50**, Track A 마지막 세션
- **장소**: 광화문 Microsoft Korea 13층
- **역할**: **세션 발표자 (첫 컨퍼런스 발표)**
    - **홈랩 인프라**
        - 라즈베리파이 4대 클러스터, Argo CD 기반 GitOps, ARM64 빌드를 위한 GitHub Actions 러너
    - **AI 에이전트 팀**
        - Hermes Agent로 팀장, 인프라 관리자, 조사원, 비평가를 구성하고 Discord에서 협업
    - **오픈소스**
        - 팀 단위 배포용 Helm 차트 [hermes-agent-helm](https://github.com/jyje/hermes-agent-helm)을 컨퍼런스에서 처음 소개
- **결과: 취미 프로젝트를 발표와 오픈소스로 연결**
    - **발표**
        - 홈랩 구축부터 에이전트 팀 운영, 업무 적용까지 40분 세션(질의응답 포함)
    - **오픈소스**
        - 발표 시점에 hermes-agent-helm의 GitHub 별은 약 20개
- **사용 기술**
    - Raspberry Pi
    - Kubernetes
    - Argo CD
    - GitHub Actions Runner Controller
    - Helm
    - Hermes Agent
    - GitHub Copilot
    - Discord


# 상세 내용

취미로 시작한 라즈베리파이를 업무에도 도움이 되는 개인 클러스터로 키운 과정과, 그 위에서 AI 에이전트 팀을 운영하며 배운 것을 이야기했습니다. 전하고 싶었던 메시지는 하나입니다. AI를 활용해 작게 시작하고 하나씩 확장해 보면 큰 도움이 된다는 것입니다.

![발표에서 소개한 라즈베리파이 클러스터 랙](/assets/img/blog/ddd-seoul-2026-rack-collage.jpg){:.lead width="800" loading="lazy"}
발표에서 소개한 라즈베리파이 클러스터 랙
{:.figcaption}

## 1. 라즈베리파이 클러스터와 GitOps

전 직장 동료에게 받은 선물에서 시작해 지금은 4대(Raspberry Pi 4 두 대, 5 두 대)가 되었습니다. 코드는 [jyje/cluster](https://github.com/jyje/cluster)에 공개되어 있습니다.

- **부트스트랩**: 다시 조립할 때마다 스크립트로 설치하던 번거로움을 부트스트랩과 Git 저장소로 바꿨습니다. 비밀값은 클러스터 키로 암호화해서 저장소에 둡니다.
- **GitOps**: Argo CD의 루트 앱이 나머지 앱을 감지해 배포하기 때문에 혼자서도 관리할 수 있습니다.
- **냉각**: 중앙의 큰 팬 하나를 가장 뜨거운 노드에 맞춰 제어하는 [pifanctl](https://github.com/jyje/pifanctl)을 만들었습니다.
- **ARM64 빌드**: GitHub Actions 러너(ARC)를 클러스터에 올려 해결했습니다. 평소에는 0개이고 필요할 때 늘어납니다.
- **GitHub Copilot과 역할 나누기**: YAML과 Helm 초안, 반복적인 확장은 Copilot에 맡기고, 저는 환경 계층처럼 결정해야 하는 일에 집중했습니다. 초기 구성은 직접 공을 들였습니다.

클러스터 점검 리포트는 처음에 GitHub Actions로 받았습니다. 그런데 남용처럼 느껴지고 인사이트도 부족해서, 지금은 팀원 에이전트가 분석하는 방식으로 옮겼습니다.

## 2. AI 에이전트 팀

AI 시대에는 개인의 노력과 판단, 코드 작성도 비용입니다. 그래서 위임하거나 자동화할 수 있는 일은 맡기는 쪽을 택했습니다.

- **하나로 시작하기**: 처음부터 팀이나 큰 시스템일 필요는 없습니다. 하나로 시작해서 일의 패턴이 보이면 역할을 나눕니다. 처음의 에이전트가 계속 팀장을 맡고, 팀원을 하나씩 떼어내는 형태를 선호합니다.
- **Hermes Agent를 고른 이유**: 선택하던 2026년 6월 무렵 최신이었고, 집 밖에서 접근할 게이트웨이가 필요했습니다. 저렴하거나 무료인 모델 공급자를 쓸 수 있고, 직접 고칠 수 있는 오픈소스라는 점도 컸습니다. 채널은 Discord로 정했습니다.
- **운영 방식**: 에이전트의 원형, 스킬, 팀 구성은 Helm 차트와 GitOps로 관리합니다. 모델 추론은 GitHub Copilot과 OpenAI Codex 같은 외부 공급자를 사용합니다.
- **역할에 맞는 권한**: 모델보다 권한을 먼저 정했습니다. 예를 들어 Hana는 클러스터 상태를 읽기 전용으로 살피고, 인프라를 바꿀 때는 바로 적용하지 않고 PR로 제안합니다.

| 이름 | 역할 | 하는 일 |
|---|---|---|
| Henry | 팀장 | 요청을 나누고, 한 번에 한 명에게 위임하고, 결과를 모아 답변 |
| Hana | 인프라 관리자 | 라즈베리파이와 쿠버네티스 상태를 살피고 코드를 검토 |
| Louis | 조사원 | 자료를 찾아 정리 |
| Victoria | 비평가 | 다른 관점에서 놓친 위험과 대안을 제시 |

팀원은 개인 워크스페이스와 공통 지식기반을 함께 쓰고, 공통 지식기반은 팀장만 고칠 수 있습니다. 비평가에는 다른 계열의 모델을 쓰는 편이 도움이 되었습니다.

## 3. 오픈소스: hermes-agent-helm

직접 구성하기가 번거롭고 시스템 프롬프트도 방대해서, 팀 단위로 배포할 수 있는 차트를 만들었습니다. [Sigrid Jin (Jin Hyung Park)](https://www.linkedin.com/in/sigridjineth/) 님이 먼저 만든 Hermes Agent Helm 차트를 기반으로 했고, 개발과 홍보를 흔쾌히 허락해 주셨습니다.

- Operator 없이 Helm 차트만으로 자원 효율적인 팀을 구성하는 것이 특징입니다.
- Hermes 업스트림 스킬은 그대로 두고, 에이전트끼리 협업하는 스킬만 추가했습니다. 기본 방식은 한 프로세스 안의 여러 페르소나인데, 컨테이너를 분리한 팀을 만들고 싶었기 때문입니다.

이번 발표가 이 차트를 처음 알린 자리였습니다.

## 4. 시행착오

- **무한 루프**: 두 에이전트가 토큰이 바닥날 때까지 서로 답장을 주고받았습니다. 훅으로 코드 수준에서 제어하도록 고쳤습니다.
- **자원 배분**: 낮은 사양의 장비에 컨테이너 약 150개를 올립니다. 대부분은 limit을 두지 않고, 자원을 많이 쓰는 것만 제한했습니다.
- **외부 접근**: 공개한 주소로 가입과 로그인 시도가 꾸준히 들어와서 접근 통제를 신경 쓰게 되었습니다.

## 5. 취미에서 현업으로

홈랩에서 검증한 인그레스, 스토리지, 노드 선택 패턴은 AKS 같은 상용 클라우드나 사내 프라이빗 클라우드로 옮기기 쉽게 설계했습니다. 이 저장소를 보여 주며 회사에서도 같은 방식의 구축을 제안했고 실무에 착수했습니다.

GitOps의 실무 장점은 세 가지로 정리했습니다. 몰래 고치는 변경이 없고, 바뀐 내용을 추적하기 쉽고, 서로 리뷰할 수 있습니다. 아키텍트로서 의사결정을 설득할 때도 좋은 근거가 되었습니다. 클라우드 비용이 부담된다면 미니 PC로 직접 해 보는 것도 권했습니다.

## 6. 질의응답

- **팀장은 팀원의 응답을 계속 기다리나요?** 기다리지 않습니다. 비동기로 맡기고 대기 상태로 돌아갑니다. 팀원은 팀장의 지식기반을 읽고, 일을 마치면 보고합니다.
- **추론은 프론티어 모델인가요, 자체 호스팅인가요?** 지금은 모두 외부 공급자입니다. 초기에 Gemma를 라즈베리파이에 올려 봤는데, 팀의 핸드오프 품질이 낮고 너무 느렸습니다.
- **전체 시스템도 공개되어 있나요?** [jyje/cluster](https://github.com/jyje/cluster)의 YAML로 공개되어 있습니다.
- **샌드박스도 인프라로 구성할 수 있나요?** 차트에 보안 정책을 적용하면 가능합니다. microVM은 아직 고려하지 않았습니다.

## 7. 발표를 마치고

첫 발표라서 준비한 내용도 전달도 부족한 점이 많았고, 많이 떨렸습니다. 그래도 질문을 많이 해 주시고 잘 들었다는 이야기를 해 주셔서 집으로 돌아가는 길이 무척 기뻤습니다.

- **참석자 의견**: 집에 가서 바로 해 보고 싶다는 의견과, 발표자가 즐기는 것이 느껴졌다는 의견을 받았습니다.
- **아쉬웠던 점**: 발표 당일 클러스터에 문제가 생겨 데모는 성공했던 Discord 대화 캡처로 대신했습니다. 에이전트 팀 파트가 길어져서 질의응답도 4분 정도로 줄었습니다. 다음에는 성공한 녹화를 기본 자료로 두고, 시간 배분도 다시 잡겠습니다.
- **감사**: 좋은 기회를 주신 DDD Seoul 운영진과 후원사, 응원해 주신 분들께 감사드립니다.

앞으로는 에이전트 팀을 더 안정화하고, 기회가 되면 GPU로 Private LLM 팀도 구성해 보려고 합니다. 사이드 프로젝트도 계속 이어가고, DDD Seoul 2027에도 더 좋은 내용으로 도전해 보고 싶습니다.

## 링크

- [현대오토에버 DevTalk 2026 발표: 업무에 쓰는 성장형 에이전트](/ko/posts/hae-devtalk-2026-self-improving-agent-at-work)
- [발표자 소개 (DDD Seoul 2026)](https://dddseoul.kr/speakers/jeayoungjeon)
- [LinkedIn 후기](https://www.linkedin.com/posts/jyje_dddseoul-dddseoul2026-microsoft-ugcPost-7535058964015665152-pxPG)
- [jyje/cluster](https://github.com/jyje/cluster), [jyje/hermes-agent-helm](https://github.com/jyje/hermes-agent-helm), [jyje/pifanctl](https://github.com/jyje/pifanctl)

발표 자료와 영상은 공유할 준비가 되면 이 글에 링크를 추가하겠습니다.
