# dsh-dida

> 세션 헤더에서 TickTick(Dida365) 할 일을 바로 관리하세요—필터, 빠른 추가, 완료, 마감일 변경, 드래그 정렬 및 11개 에이전트 도구 지원.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-dida
```

> 커뮤니티 플러그인이며 DeepSeek 공식과 무관합니다. 공식 저장소: `PerryLink/dsh-dida`. 구 패키지 `@perrylink/dsh-ticktick`은 지원 종료되었습니다.

![DSH Web UI 실제 스크린샷: 세션 헤더에 열린 dsh-dida TickTick 작업 패널](docs/assets/dsh-dida-hero-real.png)

*DSH Web UI 실제 캡처(2026-12-13, DSH `dsh-v0.3.0-rc.1`): 세션 헤더에 열린 TickTick 작업 패널.*

## 소개

`dsh-dida`는 DeepSeek Harness용 TickTick(Dida365) 작업 브리지 플러그인입니다. Web 세션 헤더에 대화형 작업 패널을 추가하고, 플러그인 페이지에 즉시 적용되는 설정 카드를 제공하며, 모델에 11개의 `ticktick_*` 도구와 타입이 지정된 `TicktickService`를 노출합니다. 모든 읽기/쓰기는 공식 TickTick MCP 엔드포인트(`mcp.dida365.com`)를 통해 클라우드 계정과 직접 동기화되며 로컬 작업 DB를 두지 않습니다.

## 빠른 시작

1. Web 프로필에 설치하고 `dsh web`을 재시작합니다:

```sh
dsh plugin --profile web add dsh-dida
```

2. TickTick 웹(아바타 → 설정 → 계정 및 보안 → API 토큰)에서 `dp_`로 시작하는 API 토큰을 발급받아 아래 중 한 곳에 설정합니다(우선순위 순):
   - **Plugins → TickTick → Configure**의 secret `token` 필드(즉시 적용)
   - 환경 변수 `DIDA365_TOKEN`
   - 토큰 파일(기본 `$DSH_HOME/.ticktick-token`)
3. 세션 헤더의 `ticktick` 버튼을 클릭하거나 대화에서 `ticktick_lists`를 호출해 연결을 확인합니다.

## 핵심 기능

- **세션 헤더 작업 패널**: 목록 필터링, 미완료/완료 전환, 전문 검색, 마감일 포함 빠른 추가, 완료 토글, 확인 후 삭제, 기한 배지(지남/오늘/내일), 드래그 정렬을 지원하며, 토큰 미설정 시 패널 내에서 바로 붙여넣어 저장할 수 있습니다.
- **11개 `ticktick_*` 에이전트 도구**: 연결 상태, 목록, 미완료/완료 작업, 생성, 일괄 추가, 완료, 삭제, 마감일 수정, 정렬, 검색을 모두 지원하며 Code Mode에서 자동 사용 가능합니다.
- **토큰 핫 리로드 및 보호 작업 가드**: 매 요청마다 토큰을 다시 읽고 HTTP 401 시 클라이언트를 자동 초기화해 재시작 없이 토큰을 교체할 수 있으며, `protectedTaskIds`에 등록된 작업은 네트워크 전송 전에 변경을 차단합니다.
- **상류 엔드포인트 경계 보완**: 프로젝트 내 작업에 대한 직접 `update_task` 서버 오류를 받은편지함 이동 → 수정 → 복귀로 자동 우회하며, 검증 실패 목록도 조용히 버리지 않고 목록별 경고를 반환합니다.

## 동작 원리

![dsh-dida 아키텍처: 세션 헤더 패널, 11개 도구, 설정 카드가 TicktickService 가드레일과 streamable-HTTP MCP 클라이언트를 거쳐 공식 TickTick 엔드포인트로 연결](docs/assets/dsh-dida-flow-v5-light.svg)

브라우저 패널(`ctx.remote.ticktick.*`), 설정 카드(`ctx.configForms`), 에이전트 도구(`ctx.tools`)가 모두 단일 `TicktickService`로 모여 내장 streamable-HTTP MCP 클라이언트를 통해 `mcp.dida365.com`과 통신합니다.

## 명령, 도구 및 UI

| 항목 | 유형 | 설명 |
|---|---|---|
| `ticktick` 패널 | 세션 헤더 UI | 목록 필터, 빠른 추가, 완료, 삭제, 마감일 변경, 드래그 정렬, 상태 표시 |
| Configure 카드 | 플러그인 설정 폼 | secret 토큰, 토큰 파일, 엔드포인트, 보호 작업 ID 즉시 수정, 연결 테스트 및 자격 증명 삭제 |
| `ticktick_status` / `ticktick_lists` / `ticktick_tasks` | 읽기 전용 도구 | 연결 상태, 전체 목록, 미완료 작업(목록별 경고 포함) 조회 |
| `ticktick_completed` / `ticktick_search` | 읽기 전용 도구 | 최근 30일 완료 작업 조회 및 전문 검색 |
| `ticktick_add` / `ticktick_batch_add` / `ticktick_complete` | 쓰기 도구 | 단일/일괄 작업 생성 및 완료 처리 |
| `ticktick_delete` / `ticktick_due` / `ticktick_reorder` | 쓰기 도구 | 작업 삭제, 마감일 설정/해제, 정수 `sortOrder` 재정렬 |

## 설정

가장 자주 쓰는 6개 핵심 설정 키입니다. 전체 16개 키는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 키 | 기본값 | 설명 |
|---|---|---|
| `token` | `''` | 설정 카드 secret 필드의 Bearer 토큰(최우선, 즉시 적용) |
| `tokenFile` | `''` | 단일 줄 토큰 파일 경로(비우면 `$DSH_HOME/.ticktick-token`) |
| `mcpUrl` | `mcp.dida365.com` | 공식 TickTick MCP 엔드포인트(기본 HTTPS) |
| `toolCallTimeoutMs` | `30000` | 단일 `tools/call` 타임아웃 상한(ms, 1000–300000) |
| `protectedTaskIds` | `[]` | 모든 변경 호출을 네트워크 전송 전 차단할 작업 ID 목록 |
| `tools.projects` | `''` | 원시 MCP 목록 도구 이름 고정(`tools.*`가 비면 자동 탐색) |

## 보안 경계, 권한 및 알려진 제한

- **선언 권한**: `browser:local-storage`, `settings:read`, `settings:write`, 외부 통신 대상은 `mcp.dida365.com`으로 제한. `dsh.capabilities`는 `network:egress`와 `tools:register`.
- **자격 증명 보호**: 토큰은 로컬 설정이나 사용자 토큰 파일에만 저장되며 `mcp.dida365.com`의 Bearer 헤더로만 전송됩니다. 설정 폼의 `token`은 `role('secret')`로 호스트가 자동 마스킹합니다.
- **엔드포인트 제한**: 국제판 TickTick MCP 엔드포인트는 미검증이며, 릴리스 전 실제 토큰으로 `probes/probe-queries.mjs` 재검증을 권장합니다.

## 호환성

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 클라이언트 `web` · 프로토콜 `harness-profile` · 라이선스 `Apache-2.0`

## 확장 및 고급 활용

- **핵심 마일스톤 보호**: 실수로 수정·삭제되면 안 되는 작업 ID를 `protectedTaskIds`에 추가하면 모델과 UI 변경 모두 전송 전 차단됩니다.
- **플러그인 설정 카드**: **Plugins → Dida → Configure**에서 원클릭 연결 테스트 및 저장된 자격 증명 삭제를 수행할 수 있습니다(`docs/assets/dsh-dida-config-real.png`).

## FAQ

**Q: TickTick API 토큰을 교체한 뒤 DSH를 재시작해야 하나요?**
아니요. 매 요청마다 토큰을 다시 읽고 HTTP 401 응답 시 MCP 클라이언트를 자동으로 초기화합니다.

**Q: 플러그인을 제거하면 로컬에 작업 데이터가 남나요?**
아니요. 모든 작업은 TickTick 클라우드에 저장됩니다. 제거 전 Configure 카드에서 **Clear Credentials**를 클릭하면 저장된 토큰까지 지울 수 있습니다.

## 생태계 및 상호운용성

`dsh-dida`는 PerryLink DSH 플러그인 제품군의 일부로 메모리, 일정, 워크플로 플러그인과 함께 사용할 수 있습니다. 전체 카탈로그는 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
