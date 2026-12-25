# Claude Code 통합사회 웹앱 A to Z — 기획·디자인·개발·배포·마케팅·인프라·운영을 Claude Code 하나로

> **대상** 2028학년도 수능 통합사회 학습 웹앱 「통사 탐라」 차기 버전(운영자 1인 · iPhone 전용 · Claude Code 클라우드 세션 기반)
> **기준일** 2026-12-25 (KST) — 요금·한도·기능은 이 날짜에 공식 문서를 직접 열어 확인한 값. 달러 환산은 2026-12-24 한국은행 원/달러 **1,335.4원** 기준(선행 보고서 [S58]).
> **자매 보고서** 『통합사회 웹앱 카카오 로그인 · 부분 유료화 실행 보고서』(REPORT 04) — 카카오 로그인(KOE205)·RLS·PortOne V2·법규·tongsax 해부는 그쪽에 있다. 이 보고서는 **"Claude Code로 기획부터 운영까지 이어지는 파이프라인"**이 중심축이다.
> **표기** `[S숫자]` = §8 "검증 출처"의 URL. **확인** = 1차 공식 문서에서 직접 확인 · **2차** = 제3자 자료에서만 확인 · **제안/추정** = 작성자 판단이며 사실이 아님.

---

## 0. 30초 요약 — 핵심 5줄

1. **2026년 말 Claude Code는 "터미널 도구"가 아니라 한 엔진을 여러 표면에서 쓰는 제품군이다.** 터미널·IDE·데스크톱·웹(claude.ai/code)·**iOS Claude 앱의 Code 탭**이 같은 CLAUDE.md·설정·MCP를 공유하고, **클라우드 세션**(구 Claude Code on the web)은 2026-09-23 정식 출시(GA)로 **Pro 이상에 포함**된다. GitHub 저장소를 Anthropic VM에 클론→수정→테스트→브랜치 푸시→PR까지 하고, 폰에서는 지시·승인·리뷰만 한다 [S1][S2][S3][S4][S22].
2. **폰(iPhone)만으로 "기획→디자인→개발→배포→마케팅→인프라·운영" 6단계를 돌리는 중심축은 5가지다.** ① 저장소에 **커밋된** `CLAUDE.md`·`.claude/agents/`·`.claude/skills/`·`.claude/settings.json`(hooks·deny)·`.mcp.json`, ② 클라우드 세션의 **PR**, ③ main 머지 → **Cloudflare Pages 자동 배포**, ④ **GitHub Actions**(CI·백업·활성 핑), ⑤ **Auto-fix**(CI 실패·리뷰 코멘트 자동 수정)와 **Artifacts**(디자인 초안 미리보기) [S5][S9][S11][S16][S2][S3].
3. **클라우드 세션은 "저장소만" 본다 — 이게 폰 워크플로우의 성패를 가른다.** `~/.claude`(개인 설정)는 안 올라가고, `.claude/settings.json`의 `allow` 규칙·플러그인 마켓플레이스는 적용되지 않으며, **hooks·`deny`/`ask` 규칙·`.mcp.json`·skills/agents/commands는 커밋하면 적용**된다. 네트워크는 기본 **Limited**(패키지 레지스트리·GitHub·SDK·허용 도메인만), 유휴 시 VM이 일시정지·회수되면 **커밋 안 한 작업은 사라진다** [S5][S2].
4. **4주 플랜(매일 일과 후 저녁 시간대 30~60분)**: W1 기획·디자인·MVP → W2 Supabase 스키마·RLS·카카오 로그인·SM-2 복습 → W3 CI·Pages 배포·OG·분석·런칭 → W4 베타·운영 자동화(백업/핑/콘텐츠 QA)·Phase 2 결제 스위치(코드만 OFF). 비용은 **Claude Pro $20/월(연 결제 환산 $17, 연 $200)** + 도메인뿐, 나머지는 전부 무료 티어다 [S23][S39][S41].
5. **폰만으로 못 하거나 PC가 잠깐 편한 일은 정직하게 분리했다**(§7.2): Kakao Developers 콘솔, Supabase 첫 프로젝트·SQL Editor, PortOne 계약 서류, 홈택스 사업자등록, 1원 결제 테스트, 아이폰 Safari 콘솔 디버깅, 큰 diff 읽기. 그리고 복무 중에는 영리행위 금지(군인복무기본법 제30조)라 **Phase 1은 100% 무료 베타**다 [S45].

---

## 1. 참고 글(@zero_to_one_ai)과 이 보고서의 범위

### 1.1 참고 쓰레드 해부 → 이 보고서의 대응

참고한 스레드(`@zero_to_one_ai`, "9시간 전" — 이미지 [S52])는 유료 기수제 과정 홍보 글이다. 그중 **범위 정의**만 그대로 가져오고, 유료 코칭 없이 같은 결과를 혼자 만드는 플레이북으로 바꿨다.

| 스레드 문장(요지) | 이 보고서의 대응 |
|---|---|
| ① "웹/앱을 **Claude Code 베이스로 기획부터 디자인·개발·배포·마케팅·인프라·운영**까지 하는 과정" | §3의 6단계 파이프라인 — 그대로 채택 |
| ② "스스로 목표가 명확하지 않거나 성장의지가 작다면 별 의미 없다" | §4의 4주 커리큘럼·주차별 합격 기준(DoD)으로 "목표→측정"을 강제 |
| ③ "노션 기반 셀프학습 + 피드백 구조" | 이 보고서 + 저장소 안 `docs/`(PRD·DECISIONS·RUNBOOK) + 프롬프트 12개로 대체 |
| ④ "무료봉사 아님, 최소 500만 원" | **0원** — Claude Pro 구독(월 2.7만 원)과 무료 티어만 사용 |
| ⑤ "2026 연말 기수까지 무료 시범운영, 내년부터 유료" | 해당 없음(이 보고서는 셀프 실행) |
| ⑥ "매주 커리큘럼 개선, 기수마다 2~3가지 업데이트" | §4 주차별 회고 + §5 보너스 프롬프트 [B4] 주간 회고 |
| ⑦ "지원서·1주차 과제 불성실 시 불합격" | §4 W1 DoD(Week 1 합격 기준) 체크박스 |

### 1.2 선행 보고서와의 역할 분담

| 주제 | 선행 보고서(2026-12-25) | 이 보고서 |
|---|---|---|
| tongsax 공개 파일 해부, 통사 탐라 현황 | §1 (전부) | 인용만 함 |
| 아키텍처·데이터 모델·RLS SQL·Edge Functions | §2·§8.1·§8.4 | 링크만 걸고 **작업 순서**에 집중 |
| 카카오 로그인 설정 순서·오류표(KOE205 등) | §3 | 프롬프트 [P6]에서 요약 |
| 부분 유료화·법규·PG·MoR 비교 | §4 | Phase 2 체크리스트로 요약 |
| 폰 개발 도구 비교(Claude vs ChatGPT) | §6.1~6.2 | **Claude Code 최신 기능·한도·워크플로우**로 대체·확장 |
| **Claude Code 엔드투엔드 파이프라인(6단계)** | 없음 | **이 보고서의 중심축** |
| **4주 폰 전용 커리큘럼·프롬프트 12개·CLAUDE.md·에이전트 3종** | 부분(프롬프트 8개) | 완성본으로 대체 |
| 비용·리스크·폰 한계 | §7 | 확장(무료 티어 한도, 클라우드 세션 리스크) |

> 이 보고서의 프롬프트·설정 파일은 선행 보고서의 SQL(§8.1)·SM-2(§8.3)·Edge Functions(§8.4)·manifest/SW(§8.5)를 그대로 전제로 한다. **두 파일을 같이 열어 두고** 쓰면 된다.

---

## 2. 2026년 12월 Claude Code 지도 — 폰에서 무엇이 되는가

### 2.1 표면(surface) — 같은 엔진, 다른 창구

| 표면 | 무엇 | 폰에서 쓸 수 있나 | 출처 |
|---|---|---|---|
| 터미널 CLI (`claude`) | 로컬 실행, 전체 기능 | ✗ (Mac/PC 필요) | [S1] |
| VS Code·JetBrains 확장 | 에디터 안에서 | ✗ | [S1] |
| 데스크톱 앱 | GUI, 클라우드 세션 시작 가능 | ✗ | [S1] |
| **웹 `claude.ai/code`** | 클라우드 세션(브라우저) | △ Safari 가능하나 불편 | [S3] |
| **iOS Claude 앱 "Code" 탭** | 클라우드 세션 시작·감시·조종 + Projects + Remote Control | **◎ 주력** | [S4] |
| 클라우드 예약 작업 (`/schedule`) | 정해진 시각에 클라우드 세션을 깨움 | ○ (웹/CLI에서 등록) | [S1][S15] |
| GitHub Actions (`claude-code-action`) | CI 안에서 Claude 실행, `@claude` 멘션 | ○ (PR 코멘트로 트리거) | [S17] |
| Remote Control | **로컬 PC의 세션**을 폰에서 조종 | ○ (단, PC가 켜져 있어야) | [S4] |

- Remote Control은 로컬 파일·도구·MCP가 필요할 때만 쓴다(PC가 꺼지면 안 됨). 폰만 있을 때는 **클라우드 세션**이 기본 [S4].
- 클라우드 세션에서 "Projects"는 여러 병렬 스레드를 Claude가 관리하는 대화형 작업 단위다 [S4].
- Claude 앱 새 세션 화면의 **음성 버튼**으로 말로 지시할 수 있다(일부 계정에 표시) [S4].

### 2.2 확장 계층 — 무엇을 어디에 두는가

| 부품 | 하는 일 | 이 앱에서의 용도 | 출처 |
|---|---|---|---|
| `CLAUDE.md` | 매 세션 시작 때 읽는 프로젝트 규칙(200줄 이하 권장) | 절대 규칙 8개·스택·디렉터리·명령 — §6.1 | [S7] |
| `.claude/rules/*.md` | 경로·파일 유형별 규칙(필요할 때만 로드) | 예: `supabase/**` 전용 규칙 | [S7] |
| **Skills** (`SKILL.md`) | 반복 절차·체크리스트. `/이름`으로 호출, 관련되면 자동 로드 | `/deploy-check`, `/content-qa` … (기존 `.claude/commands/`도 계속 동작) | [S8] |
| **Subagents** (`.claude/agents/*.md`) | 별도 컨텍스트에서 일하고 요약만 반환. 도구·모델 제한 가능 | `frontend-dev`, `db-security`, `content-qa` — §6.2 | [S9] |
| **Hooks** (`.claude/settings.json`) | 라이프사이클 이벤트에 셸 명령을 **결정적으로** 실행 | 시크릿 파일 차단, 금지 명령 차단, 종료 전 커밋 확인 — §3.3 | [S10][S11] |
| **MCP** (`.mcp.json`) | 외부 서비스 도구 연결 | Supabase(읽기 전용·프로젝트 한정), Cloudflare API | [S26][S27] |
| Plugins·마켓플레이스 | skills·hooks·agents·MCP 묶음 배포 | 공식 마켓 `claude-plugins-official`(예: `commit-commands`, `code-review`, `feature-dev`) | [S18][S19] |
| **Artifacts** | 세션 출력을 claude.ai의 살아 있는 웹 페이지로 | 디자인 옵션 2~3개 나란히 비교, PR 설명 대시보드 | [S16] |
| Cloud scheduled tasks | 클라우드에서 주기 실행 | 주간 콘텐츠 QA 요약(선택) | [S1][S15] |
| Channels | 텔레그램·디스코드·iMessage·웹훅 → 세션으로 이벤트 전달 | 선택(운영 알림) | [S1] |
| GitHub Actions 통합 | `@claude` 멘션으로 PR·이슈 처리 | 선택(폰에서 PR 코멘트로 호출) | [S17] |

**언제 hook이고 언제 skill인가**(공식 문서 요약): "매번 반드시 그렇게"는 hook, "판단이 필요"하면 skill/CLAUDE.md. CLAUDE.md의 "절대 ~하지 마라"는 요청일 뿐이고, **PreToolUse hook이 차단하면 강제**가 된다 [S6].

### 2.3 클라우드 세션(= Code 탭) 사실 카드 (2026-12-25 확인)

**무엇을 하나**
- GitHub 저장소를 격리된 Anthropic 관리 VM에 클론 → 코드 분석·수정·테스트 → **브랜치 푸시** → diff 리뷰·인라인 코멘트 → **PR 생성**. PR 생성과 추가 수정 모두 같은 대화에서 이어진다 [S3].
- 탭을 닫아도 세션은 계속 돌고, 다 끝나면 유휴 상태가 된다 [S3].
- 시작 표면 5곳: `claude.ai/code` · **iOS/Android 앱 Code 탭** · 데스크톱 앱(Cloud) · `claude --cloud` · 클라우드 예약 작업 [S2].
- **요금제**: Pro·Max·Ultra·Team 포함(Enterprise는 Claude Code 포함 좌석) [S2][S22]. 사용량 한도는 Claude·Claude Code 전체와 **같은 풀**을 쓰고, VM 추가 요금은 없다. 병렬 세션을 돌리면 한도를 그만큼 더 쓴다 [S2].

**폰 앱에서 되는 것/안 되는 것**

| 항목 | 내용 | 출처 |
|---|---|---|
| 권한 모드 | 클라우드 세션: **Accept edits · Plan · Auto**. 앱에서 **Bypass permissions는 선택 불가** | [S4] |
| 로컬 전용 명령 | `/resume` 같은 명령은 앱에서 안 됨. `/compact` `/context` `/clear`는 됨 | [S4][S2] |
| 인자형 명령 | `/model sonnet`처럼 값을 인자로 넘겨야 함(터미널식 피커 없음) | [S2] |
| PR 자동 수정 | **Auto-fix**: PR을 "지켜보고 CI 실패·리뷰 코멘트를 고쳐라"고 말로 켬(Claude GitHub App 설치 필요) | [S2] |
| 자동 수정의 주의 | 리뷰 코멘트 답글은 **운영자 GitHub 계정 이름으로** 달리고 "Claude Code" 라벨이 붙는다. 머지 충돌은 GitHub이 웹훅을 안 보내므로 자동 대응 불가 → 세션에서 rebase 요청 | [S2] |
| 세션 공유·보관 | 세션 링크 공유, 아카이브, 삭제 가능 | [S2] |

**환경·네트워크·시간 제한 — 폰 워크플로우의 함정**

| 항목 | 확인된 사실 | 출처 |
|---|---|---|
| 기본 환경 | **Default**: 네트워크 **Limited**(패키지 레지스트리·GitHub·클라우드 SDK 등 허용 도메인만), 환경변수·설치 스크립트 없음 | [S5] |
| 네트워크 3단계 | None / **Limited**(+허용 도메인 추가) / Full(모든 도메인) | [S5] |
| MCP 커넥터 | 클라우드 환경에서 켠 MCP 커넥터 트래픽은 Anthropic 서버를 거쳐 허용목록 예외로 동작 | [S5] |
| 네트워크 시크릿 | API 키를 환경에 저장하면 VM 밖에서 프록시가 해당 호스트 요청에만 붙임(Pro·Max·Ultra·Team) | [S5] |
| 유휴 | 몇 분 활동이 없으면 VM이 파일을 저장한 채 **일시정지**, 이후 **회수**될 수 있음 | [S5] |
| 회수 후 | 대화 이력은 복원. **푸시 안 한 커밋·파일 편집, 실행 중이던 셸·서브에이전트는 복원 안 됨** → 떠나기 전 "commit and push" | [S5][S2] |
| 명령 시간 | Bash 기본 대기 2분(최대 10분 요청), 시간 초과 시 백그라운드로 넘어감 | [S5] |
| MCP 로그인 대기 | MCP 커넥터 승인·서버 로그인을 기다리는 동안도 비활성으로 계산 → 그 사이 세션 만료 가능 | [S5] |

**저장소에서 클라우드 세션으로 올라가는 것/안 올라가는 것** [S5][S20]

| 저장소·계정 항목 | 클라우드 세션 | 비고 |
|---|---|---|
| 저장소 `CLAUDE.md` | **Yes** | 클론에 포함 |
| `.claude/settings.json`의 **hooks, `deny`·`ask` 규칙** | **Yes**(단일 저장소 세션) | 커밋하면 클라우드에서도 강제됨 |
| `.claude/settings.json`의 `allow` 규칙·`additionalDirectories` | **No** | 워크스페이스 신뢰가 없어서 |
| `.mcp.json` MCP 서버 | **Yes**(단일 저장소 세션) | OAuth 필요 서버는 세션 안 인증 확인 필요(§9) |
| `.claude/rules/` · `.claude/skills/` · `.claude/agents/` · `.claude/commands/` | **Yes** | 클론에 포함 |
| `~/.claude/CLAUDE.md`, `~/.claude/skills|agents|commands` | **No** | 개인 설정은 폰/PC 쪽에만 |
| 사용자·로컬 settings, 플러그인 마켓플레이스 | **No** | 커밋으로 해결하거나 claude.ai에서 켠 스킬 사용 |
| API 키·토큰 | 환경 **네트워크 시크릿**으로 | 환경변수에 넣으면 같은 환경 사용자가 읽음 |

> **결론(작성자 판단)**: "폰에서 되는가"는 "**저장소에 커밋해 두었는가**"로 결정된다. 개인 설정에 기대면 클라우드 세션에서 안 돌아간다.

### 2.4 요금제·한도 (2026-12-25 확인)

| 플랜 | 가격(달러) | 원화(1,335.4원/$) | 5시간 한도 | 주간 한도 | 비고 |
|---|---|---|---|---|---|
| Free | $0 | — | 제한적 | 제한적 | **Claude Code ✗** | 
| **Pro** | **$20/월** (연 결제 시 월 $17, 연 $200) | 26,708원 (연 환산 22,702원) | 1x | 1x | Claude Code·클라우드 세션·Artifacts·예약 작업 포함 |
| Max | $100/월 | 133,540원 | 5x | 5x | `/big-bets` 포함 |
| Ultra | $200/월 | 267,080원 | 검증 계정은 없음 | 10x | 구 Max 20x |

- 출처: 가격 [S23], 한도 구조(5시간+주간, 모든 Claude 표면·Claude Code가 같은 풀) [S24][S25], 플랜별 기능 [S15].
- **플랜별 기능 차이(Pro 기준)**: 클라우드 세션 ✓ · 클라우드 예약 작업 ✓ · Remote Control ✓ · Artifacts ✓ · Channels ✓ · 음성 통화 ✓ · GitHub Actions ✓ · **/big-bets ✗(Max+)** · **자동 PR 리뷰 제품(Code Review)·PR Steward·Analytics ✗(Team+)** [S15].
- Pro 한도에 닿으면 ① 5시간 리셋 대기 ② usage credits 켜기 ③ Max 업그레이드 ④ Console API 크레딧 중 선택 [S24]. Max·Ultra의 월 $100/$200 API 크레딧은 Claude Code·Claude 앱에는 못 쓴다는 점도 문서에 명시돼 있다 [S24].
- **추정(작성자 판단)**: Phase 1은 하루 30~60분, 하루 1~2개의 짧은 세션(각 1 PR)이라면 **Pro로 4주 커리큘럼이 가능할 것으로 보지만**, 카드 120장 데이터 정리·디자인 반복처럼 큰 세션이 몰리는 날은 5시간 한도에 걸릴 수 있다. 한도 사용량은 세션에서 `/usage`로 본다 [S12][S14]. 한도 소모 수치는 Anthropic이 공개하지 않는다(§9).

### 2.5 MCP·플러그인 — 폰 파이프라인에 붙이는 순서

| 서버 | 주소·명령 | 인증 | 쓸 곳 | 출처 |
|---|---|---|---|---|
| **Supabase MCP**(호스팅) | `claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=<REF>&read_only=true"` → `.mcp.json` 커밋 | OAuth(`/mcp` → Authenticate), PAT 불필요 | 스키마 확인·읽기 전용 진단. **쓰기 마이그레이션은 SQL Editor에서** | [S26] |
| **Cloudflare API MCP** | `https://mcp.cloudflare.com/mcp` | OAuth | Pages 배포·로그·DNS 확인, 문서 검색 | [S27] |
| GitHub MCP(원격) | `https://api.githubcopilot.com/mcp/` + PAT 헤더(`X-MCP-Toolsets`, `X-MCP-Readonly`) | PAT | 로컬 전용. **PAT을 `.mcp.json`에 커밋 금지** → 클라우드 세션에서는 세션 자체의 GitHub 프록시를 씀 | [S28] |
| Playwright MCP | `claude mcp add playwright npx @playwright/mcp@latest` | 없음 | 로컬에서만(헤드 브라우저). 폰 단독이면 브라우저 테스트는 실기기 수동 체크리스트로 대체 | [S29] |

- `.mcp.json`은 프로젝트 공유 설정 파일이다(커밋 대상) [S21].
- Supabase 문서의 보안 권고: **무인 모니터링·진단에는 `read_only=true`**, `project_ref`로 프로젝트를 고정(계정 도구 비활성), `features=database,docs`처럼 필요한 도구군만 [S26].
- 공식 플러그인 마켓: `/plugin install commit-commands@claude-plugins-official` — 커밋·푸시·PR 명령, `code-review`, `feature-dev` 등. 마켓플레이스는 클라우드 세션에서 자동으로 추가되지 않는다(저장소 선언 불가) [S18][S19][S5].

---

## 3. 6단계 엔드투엔드 파이프라인 — 「통사 탐라」 실전 구현

### 3.0 한 장 요약

```
[1 기획] docs/PRD.md · FLOWS · DATA_MODEL · MVP_CUTLINE
   │  Claude Code Plan 모드 + AskUserQuestion 인터뷰
   ▼
[2 디자인] tokens.css · 화면 명세 · AI티 빼기 체크리스트
   │  Artifacts로 옵션 비교 → 토큰 확정 → UI
   ▼
[3 개발] CLAUDE.md · .claude/agents(3역할) · hooks · .mcp.json · 스프린트 PR
   │  Supabase(RLS) · Kakao Auth · SM-2 · PWA
   ▼
[4 배포] GitHub Actions CI → PR Preview → main 머지 → Cloudflare Pages 자동 배포
   │  _headers(CSP/HSTS) · Auto-fix
   ▼
[5 마케팅] SEO·OG·동적 공유 이미지 · 인앱 배너 · X/스레드/오르비 런칭 · 무쿠키 분석 · 피드백
   │  공유 루프 3종 · KPI
   ▼
[6 인프라·운영] 무료 한도 감시 · UptimeRobot/Sentry · 7일 정지 방지 핑 · 백업 · 주간 콘텐츠 QA · 법적 페이지 · Phase 2 스위치
```

| Stage | 산출물(저장소 파일) | Claude Code 부품 | 폰에서 하는 일 | DoD 한 줄 |
|---|---|---|---|---|
| 1 기획 | `docs/PRD.md` `FLOWS.md` `DATA_MODEL.md` `MVP_CUTLINE.md` `DECISIONS.md` | Plan 모드, AskUserQuestion | 질문에 답만 | PRD 승인·머지 |
| 2 디자인 | `tokens.css` `styles.css` `index.html` | Artifacts, Plan 모드 | 옵션 고르기 | 다크/라이트 토큰 + 4탭 셸 |
| 3 개발 | `app.js` `js/*.js` `data/free/*.js` `supabase/*` `tests/*` | 에이전트 3종, hooks, MCP | PR 리뷰·머지, SQL 실행 | 아이폰에서 로그인·복습·오프라인 |
| 4 배포 | `.github/workflows/ci.yml` `_headers` `functions/og/*` | Auto-fix, `@claude`(선택) | PR 확인·머지 | PR마다 CI 통과 + Preview URL |
| 5 마케팅 | OG 메타, 공유 페이지, 이벤트·피드백 테이블, 런칭 글 | Plan, 프롬프트 | 글 게시·답장 | 공유 카드 미리보기 + 첫 10명 |
| 6 운영 | `ping.yml` `backup.yml` `docs/RUNBOOK.md` `PHASE2_CHECKLIST.md` | 클라우드 예약 작업(선택) | 주 1회 점검 | 자동 백업 1회 성공 + 정지 0회 |

---

### 3.1 Stage 1 — 기획

**목표**: "무엇을 만들지"를 저장소 문서로 고정한다. Claude Code에게 기획시키는 것이 아니라, **인터뷰어(Claude)에게 질문받고 작성자가 답해** 결정하게 만든다.

#### 차별화 5대 기능 (tongsax 대비 — 선행 보고서 §1.3·§5.3 요약)

| # | 기능 | 왜 이기나 (tongsax 약점 대응) |
|---|---|---|
| 1 | **오늘의 복습**(SM-2 간격반복 due 큐) | tongsax는 진도가 `{saved, liked, ox_pick}` 한 덩어리 JSON → "오늘 뭘 복습할지"가 없음 |
| 2 | **오답 재출제 큐**(틀리면 +10분, 박스 0→6) | 오답이 상태를 안 바꿈 |
| 3 | **헷갈리는 선지 1:1 비교 카드**(compare) | 같은 단원의 대립 개념을 좌우 비교+OX 3문항 |
| 4 | **취약점 히트맵**(단원 10칸 정답률·약점 TOP 3) | 시도 로그(append-only)가 없어 불가능 |
| 5 | **모의고사 10문항·10분 타이머** | 없음 |

+ PWA(홈 화면·오프라인), 출처 태그 필터(`[2028 예시]` `[평가원 2025-6]` `[고빈출 선지]`), 기존 「통사 탐라」의 **탐라 3회독·스토리 바·릴스·멘션 댓글 퀴즈**를 탐험/퀴즈 탭에 계승.

#### 'docs/PRD.md' 골격(인터뷰 결과로 채워진다)

```md
# PRD — 통사 탐라 2028
## 1. 문제 (한 문장)
## 2. 타깃 (고3·N수·복무 중 수험생 중 iPhone 사용자)
## 3. 가치 제안 (한 문장)
## 4. 5대 기능 + 각각의 수용 기준(측정 가능하게)
## 5. 비기능 요구 (오프라인 · LCP<2.5s · 초기 JS gzip<150KB · a11y 4.5:1 · 44px)
## 6. KPI (D1/D7 리텐션 · 로그인 전환 · 주간 복습 카드 수 · 오답 재출제 정답률)
## 7. 범위 밖 (Phase 1: 결제·광고·후원·이메일·푸시)
## 8. 미결정 사항 → docs/DECISIONS.md 로
```

#### 유저 플로우(4탭)

```
[오늘]  오늘의 복습 N장(지연되면 빨간 점) · 스트릭 · 목표 10장 진행바 · 새 카드 5장
   ↓ 카드 탭
[복습 카드] 앞면 질문만 → "답 보기" → 평가 4버튼(다시/어려움/알맞음/쉬움) → 다음 due_at
[탐험]  단원 필터 칩 10개 → 타임라인(개념/OX/비교) → 북마크·오답 표시
[퀴즈]  OX 랜덤 10 · 비교 카드 1:1 · 모의고사(10문항 10분) · 오답 노트
[나]    약점 히트맵 · 약점 TOP 3 · 통계 · 내 글 · 로그인/프로필 · 의견 보내기
```

#### 데이터 모델 요약(상세 SQL은 선행 보고서 §8.1)

| 테이블 | 역할 | 쓰기 |
|---|---|---|
| `profiles` | 닉네임·아바타(표시용) | 본인 |
| `card_state` | 카드별 box·ease·interval·due_at·reps·lapses·bookmarked | 본인 |
| `attempts` | 풀이 로그(append-only) | 본인 insert만 |
| `user_posts` | 학습자가 쓴 암기 글 | 본인 |
| `products` / `orders` / `entitlements` | Phase 2 상품·주문·권한 | orders·entitlements는 **Edge Function만** |
| `premium_cards` | 유료 카드 원문(Phase 1엔 비어 있음) | 관리자 |
| `events` / `feedback` | (Stage 5에서 추가) 무쿠키 이벤트·의견 | insert 허용 |

#### MVP 컷라인

| Must (W1~W2) | Should (W3) | Later | Never in Phase 1 |
|---|---|---|---|
| 카카오 로그인, 오늘의 복습(SM-2), 탐험 타임라인, OX·비교 카드, 오답 노트, PWA 설치·오프라인 | 취약점 히트맵, 모의고사, 공유 카드, 동적 OG, 의견 보내기 | 웹 푸시, 친구 대결, PDF 출력, 관리자 화면 | 결제 버튼·가격 표시·후원·광고·이메일 수집·GA4 |

**DoD**: PRD·FLOWS·DATA_MODEL·MVP_CUTLINE 4파일이 `main`에 있고, 오픈 질문은 `DECISIONS.md`에 "미정 + 결정 예정일"로 남아 있다. → 프롬프트 **[P2]**.

---

### 3.2 Stage 2 — 디자인

**원칙**: 색·간격·글자·모션을 **토큰 파일 하나**에 모으고, 화면 코드는 토큰만 참조한다. Claude가 만든 UI 특유의 "AI 티"는 §3.2의 체크리스트로 걸러낸다.

#### tokens.css (시드 — [P3]에서 이 파일을 만든다)

```css
:root {
  /* 색 — 라이트 */
  --bg:#f7f8fa; --surface:#ffffff; --surface-2:#eef1f5;
  --text:#111418; --text-2:#4a5560; --line:#dfe4ea;
  --accent:#1f6feb; --accent-ink:#ffffff;
  --correct:#0e8a4f; --wrong:#c93a2e; --warn:#b26a00;
  /* 형태 */
  --radius:14px; --radius-sm:10px;
  --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:24px; --space-6:32px;
  --fs-xs:12px; --fs-sm:14px; --fs-md:16px; --fs-lg:20px; --fs-xl:26px;
  --tap:44px; --tab-h:56px;
  --shadow-1:0 1px 2px rgba(0,0,0,.06); --shadow-2:0 4px 14px rgba(0,0,0,.10);
  --dur:180ms; --ease:cubic-bezier(.2,.7,.2,1);
  --font:"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :root { --bg:#0b0f14; --surface:#121821; --surface-2:#1a2330;
          --text:#e8edf3; --text-2:#9aa7b4; --line:#243040;
          --accent:#5aa2ff; --accent-ink:#0b0f14; --correct:#3fbf7f; --wrong:#ff6b5e; --warn:#e0a23a; }
}
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; }
@media (prefers-reduced-motion: reduce) { :root { --dur:0ms; } }
```

- **글꼴 Pretendard**: SIL Open Font License 1.1 — 폰트 단독 판매를 빼고 상업적 사용·수정·재배포 가능, 저작권 표시와 라이선스 동봉 조건 [S30]. CDN은 `cdn.jsdelivr.net`(CSP `font-src`에 포함).
- **접근성 숫자**: 본문 16px 이상 · 대비 4.5:1 · 터치 44px · 하단 탭 56px + `env(safe-area-inset-bottom)` · `100dvh` · `viewport-fit=cover` · `word-break:keep-all` · 숫자는 `font-variant-numeric: tabular-nums`.

#### 화면·컴포넌트 명세

| 화면/컴포넌트 | 구조 | 핵심 규칙 |
|---|---|---|
| 하단 탭 | 오늘 · 탐험 · 퀴즈 · 나 | 해시 라우팅(`#today` `#explore` `#quiz` `#me`), 56px, safe-area |
| `Card`(개념/OX) | X형 타임라인 카드: 단원 칩 · 출처 태그 · 질문 · (OX면) 두 선지 버튼 | 앞면엔 질문만, 답은 "답 보기" 후 |
| `Feedback` | 정오답 영역 `aria-live="polite"` | 색 + 아이콘 + 문장(색맹 대비) |
| `Compare` | 좌 A / 우 B, 공통점·차이 표, OX 3문항 | 좌우 44px 이상, 스와이프 없음 |
| `DueBadge` | 오늘 복습 N장 | 0이면 "내일 예약 N장" |
| `Heatmap` | 단원 10칸 색+% 숫자 | 시도 5회 미만은 회색 "표본 부족" |
| `ExamTimer` | 남은 시간 · 진행 n/10 | 백그라운드 전환 시 남은 시간 보존 |
| `PaywallSheet` | Phase 2 전용, `PAYMENTS_ENABLED=false`면 미렌더 | 선행 보고서 §5.7 문구 |

#### 다크 모드·마이크로인터랙션

- 다크는 `prefers-color-scheme` 자동 + `data-theme` 수동 토글(라이트/다크/시스템).
- 카드 뒤집기·정답 표시 180ms, `--dur` 토큰만 사용, `prefers-reduced-motion`에서 0ms.
- 정답 시 짧은 진동(가능하면 `navigator.vibrate` — iOS Safari 미지원, 무시해도 무방), 과한 애니메이션 금지.

#### "AI 티 빼는" 디자인 검수 체크리스트 (머지 전 12개)

- [ ] 기본 보라·파란 그라데이션 배경이 없다(단색 배경 + 1개 강조색)
- [ ] 이모지를 아이콘 대신 쓰지 않는다(아이콘은 인라인 SVG 1종 세트)
- [ ] 그림자 단계 2개(`--shadow-1`, `--shadow-2`)만 쓴다
- [ ] 글자 크기 단계 5개(`--fs-*`)만 쓰고, 16px 미만 본문이 없다
- [ ] 색은 `tokens.css` 변수만 쓰고 하드코딩 `#hex`가 화면 코드에 없다
- [ ] 카드 모서리 반경이 2종류 이하
- [ ] 문구 톤이 한 가지(예: 앱 전체 해요체, 또는 전체 개조식)로 통일
- [ ] 빈 상태·로딩 스켈레톤·오류 문구가 3개 화면 모두에 있다
- [ ] 버튼 라벨이 짧은 동사형("답 보기", "다시 풀기")이고 한 화면에 주 버튼이 1개
- [ ] 다크 모드에서 대비 4.5:1을 유지(캡처 확인)
- [ ] 가로 스크롤·텍스트 잘림이 아이폰 폭 390px에서 없다
- [ ] 스크린샷이 "어떤 서비스처럼 보이는가"를 다른 앱과 비교해 한 줄로 말할 수 있다

> **팁**: 디자인 옵션 2~3개를 Artifacts로 나란히 렌더해 폰에서 보고 하나를 고른다(Pro 포함) [S16]. 고른 뒤 "이 옵션의 토큰을 tokens.css에 반영해라" 한 줄로 [P3]에 이어 간다.

**DoD**: `tokens.css`·`styles.css`·4탭 셸이 Preview URL에서 열리고, 위 체크리스트 12개 중 10개 이상 통과. → 프롬프트 **[P3]**.

---

### 3.3 Stage 3 — 개발

#### 저장소 구조

```
tongsa-2028/
├─ CLAUDE.md                      ← §6.1 (커밋 필수)
├─ index.html  styles.css  tokens.css  app.js  config.js
├─ manifest.webmanifest  sw.js  _headers  robots.txt  sitemap.xml
├─ js/        router.js store.js schedule.js sync.js ui.js
├─ data/free/ units.js cards.js   ← 무료 카드만(정적)
├─ icons/     icon-192.png icon-512.png maskable-512.png
├─ functions/ og/[unit].tsx       ← 동적 OG (Pages Functions)
├─ supabase/  migrations/0001_init.sql …  functions/create-order|verify-payment|portone-webhook
├─ tests/     rls_test.sql  validate_cards.mjs  schedule.test.mjs
├─ docs/      PRD.md FLOWS.md DATA_MODEL.md MVP_CUTLINE.md DECISIONS.md RUNBOOK.md PHASE2_CHECKLIST.md
├─ .claude/   settings.json  agents/  skills/  hooks/
├─ .mcp.json
└─ .github/   workflows/ci.yml  ping.yml  backup.yml
```

#### `.claude/` 설정 파일 치트시트

| 하고 싶은 것 | 파일 | 비고 | 출처 |
|---|---|---|---|
| 매 세션 규칙 | `CLAUDE.md` | 200줄 이하, `@docs/x.md` 임포트 가능 | [S7] |
| 파일 유형별 규칙 | `.claude/rules/*.md` | 필요할 때만 로드 | [S7] |
| 툴 허용/차단 | `.claude/settings.json` `permissions` | 클라우드: deny/ask만 적용, allow는 미적용 | [S20][S5] |
| 결정적 차단 | `.claude/settings.json` `hooks` | 클라우드에서도 적용(단일 저장소) | [S10][S5] |
| 반복 워크플로우 | `.claude/skills/<이름>/SKILL.md` | `/이름`으로 호출 | [S8] |
| 전문 서브에이전트 | `.claude/agents/<이름>.md` | frontmatter: name·description·tools·model·permissionMode… | [S9][S21] |
| 팀 공유 MCP | `.mcp.json` | 커밋 | [S21] |

#### 서브에이전트 3역할 설계(전문 템플릿은 §6.2)

| 에이전트 | 언제 Claude가 부르나(description) | 도구 | 모델 | 출력 |
|---|---|---|---|---|
| `frontend-dev` | 모든 UI·클라이언트 JS 변경 | Read, Edit, Write, Grep, Glob, Bash | sonnet | 변경 요약 + 아이폰 수동 테스트 5개 |
| `db-security` | SQL·RLS·Auth·권한·결제 코드 작성/검토 | Read, Edit, Write, Grep, Glob, Bash | opus | 위험 목록(높음/중간/낮음) + diff + 회귀 테스트 |
| `content-qa` | 카드 데이터·시드 SQL 변경 | Read, Grep, Glob, Bash | sonnet | 통과/경고/실패 표 + 수정 제안 |

- 서브에이전트도 **같은 사용량 한도**를 쓴다. 기본 내장 `Explore`·`Plan`·`general-purpose`가 있으니 필요할 때만 커스텀을 추가한다. description 합계가 15,000토큰을 넘으면 경고가 뜬다 [S9].
- `db-security`는 머지 전 PR마다 부른다(프롬프트 [B2]). 유료 여부는 `entitlements`, `user_metadata` 금지(선행 보고서 §2.4).

#### hooks — CLAUDE.md의 "하지 마라"를 강제로 바꾸기

`.claude/settings.json` (프로젝트 공유, 커밋):

```json
{
  "permissions": {
    "deny": [
      "Read(./.env)",
      "Read(./**/*.pem)",
      "Bash(git push --force*)",
      "Bash(rm -rf *)"
    ]
  },
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/guard.sh", "timeout": 10 }] },
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect.sh", "timeout": 10 }] }
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/jscheck.sh" }] }
    ],
    "Stop": [
      { "matcher": "", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/done-check.sh" }] }
    ]
  }
}
```

```sh
# .claude/hooks/guard.sh — PreToolUse(Bash): 위험 명령·키 문자열 차단 (exit 2 = 차단, stderr가 Claude에게 전달)
#!/usr/bin/env sh
input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // ""')
case "$cmd" in
  *"rm -rf /"*|*"--force"*|*"service_role"*|*"PORTONE_API_SECRET"*)
    echo "차단: 금지된 명령/키 문자열이 포함됨: $cmd" >&2; exit 2 ;;
esac
exit 0
```

```sh
# .claude/hooks/protect.sh — PreToolUse(Edit|Write): 시크릿 파일과 '클라이언트 코드 속 서버 키' 차단
#!/usr/bin/env sh
input=$(cat)
f=$(printf '%s' "$input" | jq -r '.tool_input.file_path // ""')
case "$f" in
  *.env|*/.env*|*secret*|*.pem|*id_rsa*) echo "차단: 시크릿 경로($f)" >&2; exit 2 ;;
esac
c=$(printf '%s' "$input" | jq -r '.tool_input.content // .tool_input.new_string // ""')
case "$f" in
  *supabase/functions/*) exit 0 ;;   # 서버 코드는 허용
esac
case "$c" in
  *service_role*|*PORTONE_API_SECRET*) echo "차단: 서버 전용 키 문자열이 클라이언트 파일($f)에 들어감" >&2; exit 2 ;;
esac
exit 0
```

```sh
# .claude/hooks/jscheck.sh — PostToolUse(Edit|Write): .js면 문법 검사만(실패해도 계속)
#!/usr/bin/env sh
f=$(jq -r '.tool_input.file_path // ""')
case "$f" in *.js) node --check "$f" || true ;; esac
exit 0
```

```sh
# .claude/hooks/done-check.sh — Stop: 커밋 안 된 변경이 있으면 "커밋·푸시 후 종료"를 요구
#!/usr/bin/env sh
cd "$(dirname "$0")/../.." || exit 0
if [ -n "$(git status --porcelain)" ]; then
  echo '{"decision":"block","reason":"커밋되지 않은 변경이 있습니다. 변경 요약을 쓰고 commit + push 한 뒤 끝내라."}'
fi
```

- hook 이벤트·입력 형식·exit code 2의 의미·Stop의 `decision:"block"`은 공식 레퍼런스 기준 [S10][S11]. Stop hook은 연속 8회까지 계속시키면 Claude Code가 강제 종료한다(무한 루프 방지) [S10].
- `deny` 규칙은 클라우드 세션에서도 적용된다 [S5]. `allow` 규칙은 클라우드에서 적용되지 않으니 **Auto 모드**로 돌리거나 Claude의 승인 질문에 답한다 [S13][S5].
- `jq`가 VM에 설치돼 있는지 미확인 — 없으면 `node -e` 한 줄로 바꾼다(§9).

#### `.mcp.json` (커밋)

```json
{
  "mcpServers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp?project_ref=<PROJECT_REF>&read_only=true&features=database,docs"
    },
    "cloudflare-api": {
      "type": "http",
      "url": "https://mcp.cloudflare.com/mcp"
    }
  }
}
```

- Supabase는 **읽기 전용·프로젝트 고정** [S26]. Cloudflare는 OAuth(처음 `/mcp` → Authenticate) [S27].
- 클라우드 세션에서 `.mcp.json`은 로드되지만 OAuth 서버 인증은 세션 안에서 해야 한다. 인증 대기 중 세션이 비활성으로 계산될 수 있으니, **진단이 목적이 아니면 빼도 된다** [S5][S2].

#### 구현 순서(스프린트)

| 순서 | 내용 | 프롬프트 | 완료 증거 |
|---|---|---|---|
| S1 | 앱 셸·라우터·스토어(localStorage) | [P1] [P3] | Preview URL에서 4탭 이동 |
| S2 | 카드 스키마·샘플 12장·SM-2(단위 테스트 8개) | [P4] | `node --test` 통과 |
| S3 | 퀴즈·비교 카드·오답 노트·복습 카드 | [P4] | 아이폰에서 10문항 풀기 |
| S4 | Supabase 스키마+RLS+회귀 테스트 | [P5] | `rls_test.sql` 기대값 4개 |
| S5 | 카카오 로그인·인앱 배너·프로필(리다이렉트 URI `https://<REF>.supabase.co/auth/v1/callback` [S44]) | [P6] | 실기기 로그인 후 새로고침 유지 |
| S6 | 동기화·오프라인 큐·히트맵·모의고사 | [P7] | 두 기기 동기화, 비행기 모드 |
| S7 | PWA(manifest·SW·설치 안내) | [P8] | 홈 화면 앱에서 오프라인 진입 |

**보안 불변식(선행 보고서 §2.4 요약, 머지 전 확인)**: ① 모든 테이블 RLS ON + revoke + 최소 grant [S43] ② publishable 키는 공개 전제·`service_role`은 Edge Function Secret만 ③ `user_metadata`로 권한 판정 금지 [S48] ④ 유료 원문은 정적 번들 금지 ⑤ 결제 금액·상태는 서버 PortOne 조회로 대조.

**DoD**: iPhone Safari + 홈 화면 앱에서 로그인→복습→동기화→비행기 모드 순서가 통과하고, PR마다 `db-security` 리뷰와 `rls_test.sql` 결과가 붙어 있다.

---

### 3.4 Stage 4 — 배포

```
클라우드 세션 ──커밋→ 브랜치 push ──PR──▶ GitHub Actions ci.yml
                                             │ 통과
                                             ▼
                             Cloudflare Pages **Preview URL** (<hash>.tongsa-2028.pages.dev)
                                             │ 디자인 리뷰·실기기 확인
                                             ▼
                               PR merge → main → **자동 프로덕션 배포** (수 초~1분)
```

#### `.github/workflows/ci.yml` (기본 검증 5종)

```yaml
name: ci
on: { pull_request: {}, push: { branches: [main] } }
permissions: { contents: read }
jobs:
  static-checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - name: 1) JS 문법 (node --check)
        run: |
          set -e
          for f in $(git ls-files '*.js'); do node --check "$f"; done
      - name: 2) 카드 데이터 스키마·중복·출처 태그
        run: node tests/validate_cards.mjs
      - name: 3) 비밀키 문자열 스캔 (클라이언트 파일)
        run: |
          set -e
          ! git grep -nE 'service_role|PORTONE_API_SECRET|sb_secret' -- '*.js' '*.html' '*.css' ':!supabase/functions'
      - name: 4) 보안 헤더 존재 확인
        run: grep -q 'Content-Security-Policy' _headers && grep -q 'Strict-Transport-Security' _headers
      - name: 5) Phase 1 결제 UI 금지
        run: |
          set -e
          ! git grep -nE 'PortOne\.requestPayment|후원하기|구독하기' -- '*.html' '*.js' ':!supabase/functions'
```

- GitHub Free(개인)의 비공개 저장소 Actions 포함량은 **월 $12 상당의 컴퓨트**(Linux 2-core 분당 $0.006 → 약 2,000분)와 아티팩트 500MB다. 공개 저장소는 무료 [S37][S38].
- `sb_secret` 접두어는 새 Supabase 시크릿 키 표기(콘솔에서 확인 후 정확한 접두어로 고정) — §9.

#### `_headers` (Cloudflare Pages — CSP·HSTS 포함)

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.jsdelivr.net https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src 'self' https://cdn.jsdelivr.net data:; img-src 'self' data: blob:; connect-src 'self' https://<PROJECT_REF>.supabase.co wss://<PROJECT_REF>.supabase.co https://cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'

/sw.js
  Cache-Control: no-cache
/manifest.webmanifest
  Content-Type: application/manifest+json
```

- Cloudflare Web Analytics 비콘은 `static.cloudflareinsights.com`에서 로드되고 `cloudflareinsights.com/cdn-cgi/rum`(프록시 경유 시 같은 도메인 `/cdn-cgi/rum`)로 보낸다 — CSP에 이 두 호스트를 넣어야 한다 [S33][S34].

> **호스팅을 Cloudflare Pages로 두는 이유**(선행 보고서 §2.2): Vercel Hobby는 비상업 전용 [S50], GitHub Pages는 온라인 사업·상업 SaaS 금지 [S51], Cloudflare Pages는 비상업 제한 조항이 없다 [S49]. 유료화 전 무료 베타에서도 이전 비용을 아끼려면 처음부터 Cloudflare에 둔다.

#### GitHub PR 운영 규칙

| 규칙 | 이유 | 출처 |
|---|---|---|
| 한 PR = 한 프롬프트(≤400줄) | 폰에서 diff 읽기 한계 | 제안 |
| PR 설명 5줄: 바뀐 것 / 아이폰에서 확인할 것 / 롤백 방법 / 데이터 변경 여부 / 스크린샷(선택) | 머지 후 배포 노트로 쓰임 | 제안 |
| 위험 변경은 Preview URL에서 실기기 확인 후 머지 | 홈 화면 PWA 저장소 분리 이슈(선행 보고서 §3.4) | 제안 |
| **Auto-fix 켜기**: Claude 앱에서 PR을 열고 "이 PR을 지켜보고 CI 실패와 리뷰 코멘트를 고쳐 줘" | CI 실패를 새벽에도 자동 수정(Claude GitHub App 필요) | [S2] |
| (선택) `@claude` 멘션 | `claude-code-action`으로 PR 코멘트에서 Claude 호출. 저장소 시크릿 `CLAUDE_CODE_OAUTH_TOKEN`(Pro 구독, `claude setup-token`로 발급) 또는 `ANTHROPIC_API_KEY` | [S17] |

**배포 후 폰 확인 5개**: ① 프로덕션 URL에서 manifest·SW 등록 ② Supabase Auth Redirect URLs에 새 도메인 추가 ③ `sw.js` 응답 헤더 `no-cache` ④ OG 이미지 200 ⑤ 아이폰 홈 화면에 추가 후 로그인·세션 유지.

**DoD**: PR마다 CI 5종 통과, main 머지 후 프로덕션 자동 배포 확인, 위 확인 5개 완료. → 프롬프트 **[P9]**.

---

### 3.5 Stage 5 — 마케팅·그로스

#### SEO·Open Graph 기본 세트

- `<html lang="ko">`, `<title>`, `<meta name="description">`, `<link rel="canonical">`, `theme-color`, `apple-touch-icon`, `manifest`, **OG/Twitter `summary_large_image`**, JSON-LD `WebApplication`(+`name`, `applicationCategory:"EducationalApplication"`, `inLanguage:"ko"`), `robots.txt`, `sitemap.xml`, `404.html`.
- 단원별 OG는 **정적 PNG**(단원 10개) + **동적 이미지 1개**(약점 리포트·친구 대결).
- 동적 OG 구현: Cloudflare Pages Functions의 `@cloudflare/pages-plugin-vercel-og`(Satori 기반, 1200×630) 또는 `workers-og`. 생성 결과는 Cache API로 캐시하고 실패 시 공통 `/og.png`로 폴백한다 [S31][S32].

```tsx
// functions/og/[unit].tsx (요지) — @cloudflare/pages-plugin-vercel-og
import React from "react";
import vercelOGPagesPlugin from "@cloudflare/pages-plugin-vercel-og";

export const onRequest = vercelOGPagesPlugin({
  imagePathSuffix: "/social-image.png",
  component: ({ ogTitle }) => (
    <div style={{ display: "flex", width: "100%", height: "100%", padding: 64,
                  background: "#0b0f14", color: "#e8edf3", fontSize: 56 }}>{ogTitle}</div>
  ),
  extractors: {
    on: { 'meta[property="og:title"]': (p) => ({ element(el) { p.ogTitle = el.getAttribute("content"); } }) },
  },
  autoInject: { openGraph: true },
});
```

#### 공유 루프 3종(바이럴 카드)

| 루프 | 내용 | OG/링크 |
|---|---|---|
| ① 약점 리포트 PNG | 나 탭 → "약점 리포트 이미지" → canvas로 단원·정답률·"2027-11-18까지" 문구 카드 | PNG 저장/공유 시트 |
| ② 친구 대결 | "같은 단원 10문항" 링크(URL에 단원·문항 ID만) → 친구가 로그인 전에도 풀고 공유자의 결과와 비교 | `/vs?u=01&ids=…` OGP |
| ③ 탐라 3회독 카드 | 학습자 진행(1·2·3회독) 카드 | 정적 OG + 스토리 비율(1080×1920) |

- 링크 미리보기는 SNS 크롤러가 **JS를 실행하지 않으므로** HTML `<meta>`로 먼저 보여 줘야 한다(공유 페이지를 Functions에서 HTML로 응답하는 방식, [S31] 문서의 autoInject 사용). 공유 페이지에는 `noindex`를 붙인다.
- 인앱 브라우저(카카오톡·인스타·X·페이스북)에서 열리면 **"Safari에서 열기(링크 복사)" 배너**를 띄운다(로그인 PKCE 실패 방지 — 선행 보고서 §3.4, 소스 [S21] 등 그쪽 번호).

#### 런칭 퍼널 (Phase 1 = 무료 베타, 영리행위 없음)

| 채널 | 콘텐츠 형식 | 주기 | 목표 | 주의 |
|---|---|---|---|---|
| **X (운영자 계정)** | "만든 과정" 스레드, 스크린샷 1장 + 기능 1개 | 주 2~3회 | 클릭·로그인 | 같은 날 답글에 링크 |
| **스레드** | @zero_to_one_ai처럼 "만드는 과정" 짧은 글(지금 이 보고서와 같은 결) | 주 2회 | 발견 | 자랑보다 과정 기록 |
| 오르비·수만휘 | 통합사회 학습 팁 글 + 링크(규칙 확인 후) | 주 1회 이하 | 수험생 유입 | 홍보 글 양식 준수 |
| 에브리타임 | 학교 게시판은 홍보 금지·시간표 앱 성격 확인 후 | 주 1회 이하 | 초기 테스터 | 커뮤니티 규칙별 판단 |
| 카카오 오픈채팅/단톡 | 베타 테스터 10명 모집(지인) | 1회 | 피드백 | 초대 링크 발송은 본인 확인 후 |

- 4주 런칭 캘린더: W3 D20 첫 글("통합사회 앱 직접 만들고 있음") → D21 데이터 확인 → W4 D23 실기기 인증샷 → D25 "첫 10명 후기" → D27 "운영하며 겪은 실패 3가지".
- Phase 1에서 금지: 가격·결제 유도·후원·광고·제휴 링크(선행 보고서 §7.1). 복무 중 영리행위 금지 [S45].

#### 분석 — 쿠키 없이

- **Cloudflare Web Analytics**: 무료·개인정보 미수집·JS 비콘 방식. 페이지뷰·방문자·성능(Core Web Vitals) [S33][S34]. CSP 예외는 위 `_headers`.
- 자체 `events` 테이블: `name` 화이트리스트(`app_open`, `login`, `card_view`, `ox_answer`, `review_done`, `mock_done`, `share_click`, `install_prompt`), `props jsonb`, 닉네임·이메일 금지.
- KPI: D1/D7 리텐션 · 로그인 전환율(로그인 없이 사용→로그인) · 사용자당 주간 복습 카드 수 · 오답 재출제 정답률 · (Phase 2) 무료→유료 전환.
- GA4·Plausible은 "선택"(쿠키/외부 전송, 유료 등급 존재) — 초기엔 쓰지 않는 것을 권장(개인정보 처리방침 간단 유지).

#### 피드백·대기자

- `feedback` 테이블(본문 1~500자, `insert` 누구나, `select` 본인만) + 나 탭 "의견 보내기" 시트.
- 버그·건의는 GitHub **Issue Forms**(`.github/ISSUE_TEMPLATE/bug.yml`)로도 받고, 주 1회 정리한 내용을 Cloud scheduled task나 월요일 세션에서 `docs/FEEDBACK.md`에 반영(선택) [S1].
- 대기자: 결제 전 단계이므로 "곧 2028 패스" 안내만, **결제 버튼·금액·후원 문구 금지**.

**DoD**: OG 미리보기가 X·스레드·카톡에서 이미지와 함께 뜨고, Cloudflare Web Analytics에 방문이 찍히고, 첫 외부 사용자 1명이 로그인·복습을 완료. → 프롬프트 **[P10] [P11]**.

---

### 3.6 Stage 6 — 인프라·운영

#### 무료 한도 대시보드(넘치면 무엇을 하나)

| 서비스 | 무료 한도 | 넘치면/주의 | 출처 |
|---|---|---|---|
| Cloudflare Pages | 정적 요청 무제한, 빌드 500회/월, 파일 2만·25MiB | 빌드 450회에서 Pro 검토 | [S39][S40] |
| Cloudflare Pages Functions | 10만 요청/일(Workers 무료와 공유) | OG 캐시로 호출 최소화 | [S40] |
| Supabase Free | MAU 50k · DB 500MB · egress 5GB · 프로젝트 2개 · **7일 비활성 시 일시정지** | Pro $25(정지 없음) | [S41][S42] |
| GitHub Free | 비공개 Actions **월 $12 상당**(≈2,000분) · 아티팩트 500MB · 공개 무료 | $12 초과 시 차단 | [S37][S38] |
| Sentry Developer | 5,000 오류/월 · 1좌석 · 30일 보관 · 리플레이 50 | 2차 자료 기준 | [S36] |
| UptimeRobot Free | 50 모니터 · 5분 간격 · 이메일/앱 푸시 · 상태페이지 1개 · 3개월 보관 | 북미 지역 체크 | [S35] |
| Cloudflare Web Analytics | 무료 · 개인정보 미수집 | — | [S33] |

#### 모니터링 3겹

1. **UptimeRobot**: 모니터 2개 — ① 프로덕션 URL(키워드: "통사 탐라") ② `https://<REF>.supabase.co/auth/v1/health`. 무료는 5분 간격, 장애 시 이메일·앱 푸시 [S35].
2. **Sentry(선택)**: 브라우저 SDK를 `index.html`에 한 줄, CSP `connect-src`에 Sentry 호스트 추가. 무료 5,000 오류/월 [S36]. 간단 대안: `window.onerror` → `client_errors` 테이블 insert.
3. **CI·배포 알림**: GitHub 메일 + Cloudflare Pages 배포 목록. `/usage`로 Claude 한도 확인 [S12].

#### Supabase 7일 비활성 정지 방지 (`ping.yml`)

```yaml
name: supabase-ping
on:
  schedule: [{ cron: "0 3 * * 1,4" }]   # 월·목 12:00 KST
  workflow_dispatch:
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - name: REST 핑 (RLS: products is_active 공개 읽기)
        run: |
          curl -fsS "${{ secrets.SUPABASE_URL }}/rest/v1/products?select=id&limit=1" \
            -H "apikey: ${{ secrets.SUPABASE_PUBLISHABLE_KEY }}" \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_PUBLISHABLE_KEY }}" > /dev/null
```

- Supabase Free는 **7일 비활성 후 일시정지**, 하루 몇 요청이면 유지된다(선행 보고서 §2.2 [S11] = [S42]).
- 시크릿 `SUPABASE_PUBLISHABLE_KEY`는 공개 전제 값이지만 저장소 파일에 넣지 않고 GitHub Secrets로 둔다.

#### 주간 DB 백업 (`backup.yml`)

```yaml
name: db-backup
on:
  schedule: [{ cron: "0 18 * * 0" }]   # 월요일 03:00 KST
  workflow_dispatch:
jobs:
  dump:
    runs-on: ubuntu-latest
    steps:
      - name: pg_dump (public 스키마)
        run: |
          sudo apt-get update && sudo apt-get install -y postgresql-client
          pg_dump "${{ secrets.SUPABASE_DB_URL }}" --no-owner --no-privileges --schema=public \
            -f "backup-$(date +%F).sql"
      - uses: actions/upload-artifact@v4
        with: { name: "db-backup-${{ github.run_number }}", path: "backup-*.sql", retention-days: 90 }
```

- `SUPABASE_DB_URL`은 Supabase 대시보드 → Connect의 **Session pooler URI**를 권장(GitHub 러너는 IPv4). Supabase Free에는 자동 백업이 없고 Pro부터 자동 백업(선행 보고서 §2.2).
- 복원 연습을 분기에 1회: 새 프로젝트에 dump 적용 → `rls_test.sql` 실행.

#### 주간 콘텐츠 파이프라인

1. 카드 데이터는 **코드가 아니라 데이터**: 무료 `/data/free/cards.js`, 유료 `premium_cards` 시드 SQL.
2. 카드 추가 PR → CI `validate_cards.mjs` + `content-qa` 서브에이전트([B3]) → 머지 → 자동 배포.
3. 출처 태그 필수, 기출 원문 복제 금지(재진술+출처), 타 강사 정리 원문 복제 금지(선행 보고서 §4.6).
4. 유료 카드는 Phase 1에 **시드만 준비**(테이블 비어 있음) → Phase 2에서 채운다.

#### 법적 페이지·Phase 2 준비

- `/privacy`·`/terms`·`/refund` 정적 페이지 + 앱 내 모달(개인정보처리방침 항목·국외이전 고지는 선행 보고서 §4.6~4.7). Phase 1 문구에는 "결제 없음·무료 베타"를 명시.
- `docs/PHASE2_CHECKLIST.md`(복무 종료 후): ① 홈택스 간이과세 사업자등록 ② PortOne 가입·전자결제 신청(추천패키지) ③ 하단 사업자 정보·약관·환불 게시 ④ `products` 가격 확정 ⑤ **`PAYMENTS_ENABLED=true`** ⑥ 1원 테스트 결제·취소·환불 시나리오 ⑦ Supabase Pro 검토. (선행 보고서 §7.1·§4.4)
- Edge Functions 3개(`create-order`·`verify-payment`·`portone-webhook`, 웹훅 `verify_jwt=false` + 서명 검증)는 선행 보고서 §8.4 코드를 저장소에 **플래그 OFF로** 먼저 커밋한다.

**DoD**: `ping.yml`·`backup.yml` 수동 실행(github.com 모바일) 성공, `docs/RUNBOOK.md`에 장애 5종 대응, 법적 페이지 3개 배포. → 프롬프트 **[P12]**.

---

## 4. 4주 실행 커리큘럼 — 매일 일과 후 저녁 시간대 30~60분, iPhone만

> **하루 운영 규칙**: ① 일과 후 앱 열기 → 전날 세션/PR 상태 확인(3분) ② Claude Code 탭 → 어제 브랜치/새 브랜치 선택 → 오늘 프롬프트 1개 제출 ③ 결과가 나올 때까지 다른 일 하며 확인 ④ 디프·Preview 확인 → 머지 ⑤ 마무리 전에 "커밋·푸시" 확인 ⑥ 그날 작업 종료. **한 세션 = 한 PR**, 하루 1~2 세션. 세션을 떠나기 전엔 항상 commit & push(VM 회수 대비) [S5].

### Week 1 — 기획·디자인·MVP (D1~D7)

| 일 | 작업(30~60분) | 프롬프트 | 완료 증거 |
|---|---|---|---|
| D1 월 | GitHub `tongsa-2028`(Private, README) → Claude 앱 Code 탭 → GitHub 연결 → 저장소 선택 | [P1] | CLAUDE.md·골격 파일 커밋 |
| D2 화 | **Plan 모드**로 기획 인터뷰(질문 3라운드에 답) | [P2] | docs 4파일 PR |
| D3 수 | 디자인 토큰 + 4탭 셸 + 오늘/탐험 탭 | [P3] | Preview URL 4탭 |
| D4 목 | Artifacts로 옵션 2개 비교 → 토큰 다듬기 | 이어서 | 캡처 |
| D5 금 | SM-2 + 퀴즈·비교 카드·오답 노트 | [P4] | `node --test` 통과 |
| D6 토 | 샘플 카드 12장 내용 점검(직접 쓴 카드로 교체) | 이어서 | 카드 목록 |
| D7 일 | 주간 회고, 다음 주 목표 한 줄 | [B4] | DECISIONS.md |

- **합격 기준(DoD)** — [ ] Preview URL이 아이폰 Safari에서 열린다 · [ ] 4탭 이동·복습 카드 평가 4버튼 동작 · [ ] `node --test` 통과 · [ ] CLAUDE.md 200줄 이하 · [ ] AI 티 체크리스트 10/12.

### Week 2 — 로그인·RLS·복습 알고리즘 (D8~D14)

| 일 | 작업 | 프롬프트 | 완료 증거 |
|---|---|---|---|
| D8 월 | Supabase 프로젝트(Tokyo) → 스키마·RLS·테스트 SQL | [P5] | SQL Editor 실행 |
| D9 화 | `rls_test.sql` 실행 결과 반영, 실패 수정 | 이어서 | 기대값 4개 |
| D10 수 | Kakao Developers 앱·REST 키·시크릿·리다이렉트 URI → Supabase Kakao ON·"Allow users without an email" ON | 콘솔 작업 | 설정 캡처 |
| D11 목 | 카카오 로그인·인앱 배너·프로필 | [P6] | 실기기 로그인 |
| D12 금 | 동기화·오프라인 큐·히트맵·모의고사 | [P7] | 두 기기 동기화 |
| D13 토 | 실기기 체크리스트(홈 화면 앱 로그인 포함) | [B1] | 체크 6개 |
| D14 일 | PWA(manifest·SW·설치 안내) | [P8] | 오프라인 진입 |

- **합격 기준** — [ ] 아이폰 Safari 로그인 → 새로고침 유지 · [ ] 로그아웃 상태에서 `premium_cards` 0건 · [ ] 비행기 모드에서 오늘의 복습 가능 · [ ] 모의고사 10문항 10분 · [ ] 히트맵 10칸 표시.

### Week 3 — 배포·마케팅·분석 (D15~D21)

| 일 | 작업 | 프롬프트 | 완료 증거 |
|---|---|---|---|
| D15 월 | CI 5종 + `_headers` + `validate_cards.mjs` | [P9] | PR에서 CI 초록 |
| D16 화 | Cloudflare Pages Git 연동 확인 → 머지 → 프로덕션, Auto-fix 켜기 | 이어서 | 프로덕션 URL |
| D17 수 | SEO·OG·동적 OG·공유 루프 | [P10] | OG 미리보기 |
| D18 목 | 공유 링크 실제 미리보기 확인(X·스레드·카톡) | 이어서 | 캡처 |
| D19 금 | Web Analytics·events·feedback·대기자 | [P11] | 첫 방문 집계 |
| D20 토 | 첫 런칭 글("만드는 과정") 게시 | 이어서 | 게시 URL |
| D21 일 | 데이터 확인·회고 | [B4] | KPI 표 |

- **합격 기준** — [ ] PR마다 CI 통과 · [ ] main 머지 후 프로덕션 자동 배포 · [ ] X/스레드/카톡 OG 카드 이미지 표시 · [ ] Cloudflare Web Analytics 방문 1+ · [ ] 첫 외부 사용자 로그인.

### Week 4 — 베타 테스트·운영 자동화·결제 준비 (D22~D28)

| 일 | 작업 | 프롬프트 | 완료 증거 |
|---|---|---|---|
| D22 월 | ping·backup 워크플로, Edge Functions(플래그 OFF), RUNBOOK | [P12] | Actions 수동 실행 성공 |
| D23 화 | 베타 10명 초대 → 피드백 | 콘텐츠 | 피드백 5건 |
| D24 수 | 버그 처리(디버그 템플릿) | [B1] | 이슈 닫힘 |
| D25 목 | 데이터 120장 content-qa 정리 | [B3] | 통과/경고 표 |
| D26 금 | 보안 리뷰(공격자 관점) | [B2] | 위험 목록 0(높음) |
| D27 토 | Phase 2 체크리스트 점검·법적 페이지 문구 | 이어서 | PHASE2_CHECKLIST |
| D28 일 | 4주 회고, W5+ 계획 | [B4] | DECISIONS.md |

- **합격 기준** — [ ] ping·backup 1회 성공 · [ ] 베타 10명 중 5명 이상 1회 복습 완료 · [ ] 높은 위험 보안 항목 0 · [ ] Phase 2 스위치 OFF 상태에서 결제 위젯·문구 없음.

---

## 5. 실전 프롬프트 12개 (복붙용)

> **사용법**: 클라우드 세션(Code 탭)에서 저장소 `tongsa-2028`을 고르고, 프롬프트를 그대로 붙여넣는다. **[P5] [P6] [P8] [P12]**는 선행 보고서의 SQL·manifest/SW·Edge Function 코드를 참조하므로, 미리 `docs/schema_draft.sql` 등으로 저장소에 복사해 두거나 프롬프트 끝에 해당 코드 블록을 붙여넣는다. 모든 프롬프트 마지막 줄의 **"요약 + 체크리스트 5개 + commit & push"**는 지우지 않는다.

**[P1] D1 — 저장소 뼈대 + CLAUDE.md**

```
너는 이 저장소(tongsa-2028)의 시니어 엔지니어다. 먼저 저장소 파일을 모두 읽고 구조를 5줄로 요약해라.
1) 프로젝트 루트에 CLAUDE.md를 작성해라(아래 내용을 그대로 넣고, 저장소에 맞게 빠진 것만 보강). 200줄 이하.
--- (여기에 §6.1 CLAUDE.md 완성본 붙여넣기) ---
2) 빈 골격을 만들어라: index.html(viewport-fit=cover, lang="ko"), styles.css, tokens.css(§3.2 시드), app.js, config.js,
   js/.gitkeep, data/free/.gitkeep, docs/PRD.md·FLOWS.md·DATA_MODEL.md·DECISIONS.md(제목+빈 절),
   .gitignore(node_modules, .env, .dev.vars).
3) 이번 PR에서 Supabase·로그인·결제·PWA는 건드리지 않는다.
끝: 변경 요약 + 아이폰에서 확인할 체크리스트 5개 + commit & push.
```

**[P2] D2 — 기획 인터뷰 → PRD (Plan 모드 권장)**

```
이 세션은 Plan 모드다(파일 편집 금지).
너는 2028 수능 통합사회 1인 개발자의 PM이다. 아래 전제로 운영자에게 질문하며 기획을 확정해라.
전제: 벤치마크 tongsax는 정적 posts.js에 전체 콘텐츠·진도는 한 행 JSON → 우린 (1) 무료 카드 120장(정적) (2) Phase 1 무료 베타·결제 없음
(3) iPhone만 사용 (4) 차별화 5대 기능: 오늘의 복습(SM-2 due 큐)·오답 재출제 큐·헷갈리는 선지 1:1 비교·취약점 히트맵·모의고사(10문항).
진행:
1) AskUserQuestion으로 한 번에 최대 5개씩, 총 3라운드 질문(핵심 가치 / MVP 컷라인 / 데이터 모델·단원 10개 / 스트릭·목표·카피 톤).
2) 운영자의 답을 받은 뒤 docs/PRD.md·docs/FLOWS.md·docs/DATA_MODEL.md·docs/MVP_CUTLINE.md를 채우는 계획을 제시해라
   (각 파일에 들어갈 절 제목과 1줄 요지). 미정 결정은 docs/DECISIONS.md에 "미정 + 결정 예정일"로.
3) 운영자가 "승인"이라고 하면 그때 편집 모드로 전환해 작성해라.
```

**[P3] D3 — 디자인 토큰 + 앱 셸(4탭) + 오늘/탐험**

```
CLAUDE.md의 절대 규칙과 디자인 규칙을 따른다.
- tokens.css: §3.2 시드 그대로(라이트/다크 CSS 변수, reduced-motion). styles.css는 'var(--...)'만 사용.
- index.html: viewport-fit=cover, lang="ko", theme-color, <link rel="manifest" href="/manifest.webmanifest">(파일은 아직 없어도 됨),
  Pretendard CDN(cdn.jsdelivr.net), apple-touch-icon.
- 하단 탭 4개(오늘 #today / 탐험 #explore / 퀴즈 #quiz / 나 #me), 해시 라우팅(js/router.js), 56px + env(safe-area-inset-bottom), min-height 100dvh.
- 오늘 탭: "오늘의 복습 N장"(placeholder 3장), 스트릭·일일 목표 10장 진행 바, "새 카드 5장" 버튼(비활성), DueBadge.
- 탐험 탭: 단원 필터 칩 10개(가로 스크롤), X형 타임라인 카드(개념/OX, 출처 태그 칩), 스토리 바(placeholder).
- 접근성: 터치 44px, 시맨틱 태그, aria-live 피드백 영역, :focus-visible 링, 대비 4.5:1.
- 이번 PR에서 Supabase·로그인·결제·PWA는 건드리지 않는다. 외부 라이브러리 추가 금지.
끝: 변경 요약 + 아이폰 Safari 확인 체크리스트 5개 + commit & push.
```

**[P4] D5 — SM-2 · 퀴즈 · 비교 카드 · 오답 노트**

```
CLAUDE.md 규칙에 따라:
1) js/schedule.js — SM-2 변형 순수 함수 schedule(state, grade, now). grade 0=다시 1=어려움 2=알맞음 3=쉬움.
   다시: box=0, +10분, ease-0.2(≥1.3) / 어려움: ease-0.15, interval=reps0→1일 또는 ×1.2 / 알맞음: reps0→1일, reps1→6일, 이후 ×ease
   / 쉬움: ease+0.15(≤3.0), reps0→2일, reps1→8일, 이후 ×ease×1.3. due_at은 다음 날 06:00 정렬.
   tests/schedule.test.mjs에 node --test 단위 테스트 8개.
2) js/store.js — 로그인 전 localStorage 모드: card_state · attempts(append-only, 수정·삭제 금지).
3) /data/free/units.js(단원 10개: 코드·이름) /data/free/cards.js(샘플 12장: concept 4, ox 6, compare 2) — 스키마는 CLAUDE.md 데이터 규칙.
4) 퀴즈 탭: OX 랜덤 10문항 / compare 카드(좌 A·우 B·공통점·차이표 + OX 3문항) / 오답 노트(최근 틀린 순, "N번 틀림" 배지, 같은 단원 다시 풀기).
5) 오늘 탭 복습 카드: 앞면 질문만 → "답 보기" → 평가 4버튼(다시/어려움/알맞음/쉬움) → 다음 due_at 표시.
끝: 변경 요약 + 체크리스트 5개 + commit & push.
```

**[P5] D8 — Supabase 스키마 · RLS · 회귀 테스트 (db-security 위임)**

```
db-security 서브에이전트를 사용해라(Agent 도구). 지시는 아래와 같다:
- 입력: docs/schema_draft.sql(선행 보고서 §8.1 SQL 전체) — 없으면 docs/DATA_MODEL.md 초안을 스키마로 확정해 운영자에게 확인 요청.
- 산출: supabase/migrations/0001_init.sql (profiles·card_state·attempts·user_posts·v_unit_stats·products·orders·entitlements·premium_cards,
  has_active_entitlement(), 모든 테이블 RLS ON + revoke all from anon, authenticated + 필요한 최소 grant + 정책),
  tests/rls_test.sql(anon 0건 / 타인 행 0건 / 비유료 premium_cards 0건 / 권한 부여 후 >0건),
  js/supabase.js(createClient: supabase, auth:{flowType:"pkce", detectSessionInUrl:true, persistSession:true}), config.js 공개값 자리표시자.
- 클라이언트 파일에 service_role·PORTONE_API_SECRET 문자열이 없는지 git grep 결과를 붙여라.
- 운영자가 폰 Safari의 SQL Editor에서 직접 실행하므로: "실행 순서"와 "되돌리기 SQL"을 함께 적어라.
끝: 변경 요약 + 실행 순서 + commit & push.
```

**[P6] D11 — 카카오 로그인 + 인앱 브라우저 배너**

```
frontend-dev와 db-security를 써서 Supabase Auth 카카오 로그인을 붙여라.
- config.js: { supabaseUrl, supabasePublishableKey, paymentsEnabled:false } — 공개값만.
- app.js: signInWithOAuth({ provider:"kakao", options:{ redirectTo: location.origin + location.pathname,
  queryParams:{ scope:"profile_nickname profile_image" }}}). account_email 금지(KOE205). 이메일 미수집.
- 콜백: URL의 code를 exchangeCodeForSession으로 교환, 주소창 정리. error가 있으면 error·error_description을 큰 글씨로(스크린샷용).
- 인앱 브라우저(UA에 KAKAOTALK|Instagram|FBAN|FBAV|Line/|NAVER)면 상단 배너 "Safari에서 열기" + "링크 복사".
- 로그인 후 profiles upsert(닉네임·아바타는 표시용으로만), 로그아웃 버튼(로컬 signOut), kakaoBusy는 실패 경로에서 반드시 false.
- 나 탭: 로그인 전 "카카오로 시작하기", 로그인 후 닉네임·아바타·로그아웃.
끝: 변경 요약 + 아이폰 실기기 테스트 체크리스트 6개 + commit & push.
```

**[P7] D12 — 동기화 · 오프라인 큐 · 히트맵 · 모의고사**

```
CLAUDE.md 규칙에 따라:
1) js/sync.js: 로그인하면 (a) 로컬 card_state를 서버와 병합(같은 카드면 due_at이 늦은 쪽 유지) (b) 로컬 attempts 전부 insert
   (c) 이후 평가·풀이는 card_state upsert + attempts insert. 오프라인이면 IndexedDB 큐에 넣고 online 이벤트에서 순차 flush(실패 재시도 횟수 배지).
2) 나 탭: 취약점 히트맵(단원 10칸, 정답률 % 숫자+색, 시도 5회 미만은 회색 "표본 부족"), 약점 TOP 3, "이 단원 10문항" 버튼.
3) 모의고사: 10문항 랜덤, 10분 타이머, 제출 후 문항별 정오답·해설·출처 태그·점수 카드. mode:"exam"으로만 기록하고 card_state는 바꾸지 않음.
4) 로그아웃 상태에서는 기존 localStorage 모드 유지. 유료 카드(premium_cards)는 이번에 조회하지 않는다.
끝: 변경 요약 + 체크리스트 5개 + commit & push.
```

**[P8] D14 — PWA · 오프라인 · 설치 안내**

```
CLAUDE.md 규칙에 따라 PWA를 붙여라(선행 보고서 §8.5의 manifest.webmanifest·sw.js를 기준으로 확장).
- manifest: name/short_name/id/start_url/scope/display standalone/lang ko/theme_color/background_color/icons 192·512·maskable.
- sw.js: 앱 셸 cache-first(버전 상수 CACHE), supabase.co·/auth 경로는 캐시 금지, navigate 요청은 캐시된 index.html 폴백,
  새 SW 발견 시 "업데이트 준비됨 · 새로고침" 배너.
- 설치 안내 배너: iOS Safari면 "공유 → 홈 화면에 추가"(iOS 26은 '웹 앱으로 열기' 스위치 ON 안내), 닫으면 7일간 안 보임.
- 아이콘은 placeholder PNG 3개(/icons). 배너·오프라인 배지("오프라인 · 저장됨 N개") 스타일은 토큰만 사용.
- 성능: app.js+gzip 크기를 실제로 측정해 보고(150KB 이하 목표). 이미지 width/height, 폰트 display=swap.
끝: 변경 요약 + 아이폰 확인 체크리스트 5개 + commit & push.
```

**[P9] D15 — CI 5종 · `_headers` · 자동 배포 확인**

```
CLAUDE.md 규칙에 따라 배포 안전망을 만들어라.
- .github/workflows/ci.yml (§3.4 yml 그대로): (1) 모든 *.js node --check (2) node tests/validate_cards.mjs (3) 클라이언트 파일의
  service_role|PORTONE_API_SECRET|sb_secret 금지 (4) _headers에 CSP·HSTS 존재 (5) Phase 1 금지어(PortOne.requestPayment|후원하기|구독하기).
- tests/validate_cards.mjs: 카드 id 형식, unit·type, answer, explanation(1문장 이상), source_tag, question 중복, compare는 diff 3행 이상.
- _headers: §3.4 블록 그대로(도메인·PROJECT_REF는 자리표시자). sw.js no-cache, manifest Content-Type.
- Cloudflare Pages는 Git 연동(빌드 명령 없음, output "/") 상태라고 가정. "main 머지 → 자동 프로덕션"과 "브랜치 PR → Preview URL"을 확인하는 체크리스트를 써라.
- PR 본문 템플릿(.github/pull_request_template.md): 바뀐 것 / 아이폰에서 확인할 것 / 롤백 / 데이터 변경 / 스크린샷.
끝: 변경 요약 + 체크리스트 5개 + commit & push.
```

**[P10] D17 — SEO · OG · 동적 공유 이미지 · 공유 루프**

```
CLAUDE.md 규칙에 따라:
- index.html head: title·meta description·canonical·og:title/description/image/url·twitter:card summary_large_image·apple-touch-icon·theme-color·JSON-LD WebApplication.
- robots.txt, sitemap.xml, 404.html.
- functions/og/[unit].tsx: @cloudflare/pages-plugin-vercel-og로 1200×630 이미지(단원명·"통사 탐라"·정답률 자리표시자). 실패 시 /og.png 폴백. 캐시 헤더(Cache-Control: public, max-age=300).
- 공유 루프: (1) 약점 리포트 canvas PNG(저장/공유) (2) "친구 대결" 공유 페이지(/vs?u=01&ids=...) — 크롤러엔 OG 메타 HTML, 브라우저엔 앱으로 이동, noindex (3) 탐라 3회독 카드.
- 미리보기 확인 방법(Preview URL에서 curl로 og:image 200 확인)을 적어라.
끝: 변경 요약 + 체크리스트 5개 + commit & push.
```

**[P11] D19 — 분석 · 피드백 · 대기자 · 런칭 글**

```
CLAUDE.md 규칙에 따라(Phase 1: 결제·후원·광고·이메일 수집 금지):
- index.html에 Cloudflare Web Analytics 비콘 스니펫(defer) 추가. CSP의 script-src·connect-src에 호스트가 이미 있는지 확인.
- supabase/migrations/0002_events_feedback.sql: events(name 화이트리스트 CHECK, props jsonb, user_id nullable, created_at) — insert는 anon·authenticated,
  select는 본인만; feedback(body 1~500자 CHECK, page, user_id nullable) — insert 누구나, select 본인만. RLS·grant·정책·회귀 테스트 포함.
- 이벤트 호출: app_open, login, card_view, ox_answer, review_done, mock_done, share_click, install_prompt. 닉네임·이메일은 넣지 않는다.
- 나 탭 "의견 보내기" 시트(feedback insert). "곧 2028 패스" 안내만, 결제 버튼·금액·후원 문구 없음.
- 런칭 글 초안 3개(마크다운): (a) 앱 소개 (b) 만든 과정 빌드 인 퍼블릭 (c) 첫 주 데이터 회고. 수치는 이벤트 테이블에서 뽑는 SQL 예시와 함께.
끝: 변경 요약 + 체크리스트 5개 + commit & push.
```

**[P12] D22 — 운영 자동화 · Phase 2 스위치 준비(코드만 OFF)**

```
CLAUDE.md 규칙에 따라:
- .github/workflows/ping.yml (§3.6) — 월·목 cron REST 핑(시크릿 SUPABASE_URL·SUPABASE_PUBLISHABLE_KEY).
- .github/workflows/backup.yml (§3.6) — 주 1회 pg_dump(Session pooler URI, 시크릿 SUPABASE_DB_URL) → artifact 90일.
- supabase/functions/create-order·verify-payment·portone-webhook (선행 보고서 §8.4 기준, 웹훅 verify_jwt=false·서명 검증·멱등성).
  클라이언트 결제 호출 코드는 paymentsEnabled && 로그인일 때만 동작하고, false면 PaywallSheet를 아예 렌더하지 않는다.
- docs/RUNBOOK.md: 장애 5종(로그인 실패·CI 실패·Pages 배포 실패·Supabase 정지·결제 웹훅 누락)의 1차 조치·확인 URL·연락처.
- docs/PHASE2_CHECKLIST.md: 선행 보고서 §7.1 순서(사업자등록→PortOne→가격→게시→스위치 ON→1원 테스트→환불 시나리오).
- tests/validate_cards.mjs와 지침을 content-qa 서브에이전트가 쓸 수 있게 .claude/agents/content-qa.md 설명을 확인.
끝: 변경 요약 + 체크리스트 5개 + commit & push.
```

### 보너스 프롬프트 4개 (매주 반복 사용)

**[B1] 디버그 템플릿**

```
증상: (한 줄)
재현: (iPhone Safari / 홈 화면 앱 / 카카오톡 인앱 / Preview URL 중 무엇, 누른 순서)
로그: (화면에 뜬 error·code·HTTP 상태, 또는 나 탭 진단 칩의 내용)
최근 바꾼 것: (마지막 머지 PR 제목)
요청: 1) 원인 가설 3개를 가능성 순으로, 각각 증거 2) 가장 작은 수정 diff 3) 회귀 테스트 체크리스트 3개. 추측은 "추측"이라고 표시. 수정은 별도 브랜치.
끝: commit & push.
```

**[B2] 보안 리뷰(머지 전, db-security로)**

```
db-security 서브에이전트: 이번 PR diff를 공격자 관점에서 검토해라. 시나리오 — ① 로그아웃 상태(publishable 키만 가진 공격자)가
premium_cards·entitlements·orders·events를 읽거나 쓰는 법 ② 로그인 사용자가 updateUser({data})로 권한을 바꾸는 법
③ 금액 조작·paymentId 재사용 ④ 웹훅 위조 ⑤ XSS(사용자 글·닉네임·공유 페이지). 각 시나리오의 현재 방어, 뚫리면 최소 수정, 남는 위험(높음/중간/낮음).
```

**[B3] 콘텐츠 QA(content-qa로)**

```
content-qa 서브에이전트: /data/free/cards.js와 premium 시드 SQL을 검사해라.
- 카드 스키마(id·unit·type·answer·explanation·source_tag), compare diff 3행 이상, OX explanation.
- question 정규화 중복, 유사도 0.9 이상 경고, 기출 원문과 20자 이상 일치 경고(재진술 필요).
- node tests/validate_cards.mjs 결과 첨부. 결과 표: 통과 N / 경고 N / 실패 N + 수정 제안(데이터만, 코드 변경 금지).
```

**[B4] 주간 회고(일요일, Plan 모드)**

```
Plan 모드다. 이번 주 머지된 PR 목록·이벤트 수(events 집계 SQL)·열린 이슈를 읽고 docs/WEEKLY.md에 한 주 회고를 써라:
1) 이번 주 완료 2) 지표(방문·로그인·복습 카드·D7) 3) 막힌 것·원인 4) 다음 주 목표 1개와 프롬프트 1개 5) DECISIONS.md에 추가할 결정.
승인 후에만 파일에 쓴다.
```

---

## 6. 복붙 자산 — CLAUDE.md 완성본 · 에이전트 3종

### 6.1 `CLAUDE.md` 완성본 (프로젝트 루트, 약 70줄)

```md
# 통사 탐라 (tongsa-2028) — 2028 통합사회 학습 PWA

## 한 줄 정의
2028학년도 수능 통합사회 대비, "오늘 무엇을 복습할지 1초에 보여 주는" 모바일 우선 학습 PWA.
운영자 1인. 개발은 iPhone의 Claude Code 클라우드 세션에서만 한다. 호스팅 Cloudflare Pages, 백엔드 Supabase.

## 절대 규칙 (위반 시 작업을 멈추고 이유를 말할 것)
1. 유료 콘텐츠 원문을 HTML/JS 정적 번들에 넣지 않는다. 무료 카드만 정적(/data/free/*.js), 유료는 public.premium_cards(RLS)만.
2. service_role 키·PortOne API Secret을 저장소·클라이언트에 절대 넣지 않는다. Edge Function Secret만.
3. 새 public 테이블은 RLS ON + revoke + 최소 grant + 정책 + tests/rls_test.sql 회귀 테스트를 같은 PR에 포함.
4. 유료·관리자 판정에 user_metadata·클라이언트 변수를 쓰지 않는다. public.entitlements 또는 app_metadata만.
5. 결제 금액·상태는 서버에서 PortOne 단건 조회로 대조한 뒤에만 반영.
6. 카카오 OAuth scope에 account_email을 넣지 않는다(KOE205). 이메일 미수집(Allow users without an email).
7. PAYMENTS_ENABLED=false 기본. Phase 1(복무 중)에는 결제·광고·후원·스폰서 코드와 문구를 UI에 노출하지 않는다.
8. 확실하지 않은 API·정책·수치는 지어내지 말고 "확인 필요"로 표시.

## 기술 스택 (고정)
- HTML + CSS + 바닐라 ES2022 모듈. 번들러·프레임워크·TypeScript·CSS 프레임워크 금지. 초기 JS gzip 150KB 이하.
- Cloudflare Pages(Git 연동, 빌드 명령 없음, output "/"), Pages Functions는 functions/ 아래 TSX(OG 전용).
- Supabase Free(도쿄), supabase-js v2(CDN), Auth(Kakao, PKCE).
- 결제(Phase 2, 코드만): PortOne V2 + Supabase Edge Functions(Deno).

## 디렉터리
index.html styles.css tokens.css app.js config.js manifest.webmanifest sw.js _headers robots.txt sitemap.xml
js/ router.js store.js schedule.js sync.js ui.js supabase.js
data/free/ units.js cards.js
functions/og/[unit].tsx
supabase/migrations/*.sql · supabase/functions/*
tests/ rls_test.sql validate_cards.mjs schedule.test.mjs
docs/ PRD.md FLOWS.md DATA_MODEL.md MVP_CUTLINE.md DECISIONS.md RUNBOOK.md PHASE2_CHECKLIST.md
.claude/ settings.json agents/ skills/ hooks/

## 검증 명령
- 문법: for f in $(git ls-files '*.js'); do node --check "$f"; done
- 카드: node tests/validate_cards.mjs
- 스케줄러: node --test tests/schedule.test.mjs   (테스트 파일은 tests/ 안, package.json 없이 node --test)

## 디자인 규칙
- 색·간격·글자·모션은 tokens.css 변수만. 하드코딩 색 금지. 라이트/다크 모두 대비 4.5:1.
- Pretendard, 본문 16px, word-break: keep-all, 숫자 tabular-nums.
- 터치 44px, 하단 탭 56px + env(safe-area-inset-bottom), 100dvh, prefers-reduced-motion 존중.
- 복습 카드는 앞면 질문만 → "답 보기" → 평가 4버튼(다시/어려움/알맞음/쉬움).

## 데이터 규칙
- card_id = "단원코드-번호"(예: 01-003). attempts는 append-only(수정·삭제 코드 금지).
- 카드: { id, unit, area, type:"concept"|"ox"|"compare", source_tag, question, options?, answer, explanation, premium:false }
  compare는 { left:{term,def,trap}, right:{term,def,trap}, diff:[{k,a,b}, …≥3] }.
- 유료 카드는 premium_cards.payload에 같은 스키마. 기출 원문 복제 금지: 재진술 + 출처 태그.

## 작업 방식 (클라우드 세션)
- 한 세션 = 한 PR. 범위 밖 리팩터링 금지. diff 400줄 초과 시 쪼갠다.
- 큰 변경 전 Plan 모드로 계획 → 승인 후 편집.
- 끝내기 전 반드시: ① 변경 요약 ② 테스트 체크리스트 5개 ③ commit + push (VM 회수 대비).
- 서브에이전트: frontend-dev(UI) · db-security(SQL·Auth·권한) · content-qa(카드 데이터). db-security 리뷰 없이 머지 금지.

## 하지 말 것
- 프레임워크·번들러 도입, 외부 JS 의존성 추가
- GA4 등 쿠키 기반 추적, 광고, 이메일 수집
- Phase 1에서 결제 UI·가격 표시·후원 문구
```

### 6.2 `.claude/agents/*.md` 3종

**`.claude/agents/frontend-dev.md`**

```md
---
name: frontend-dev
description: 모바일 우선 정적 UI(HTML/CSS/바닐라 JS)를 설계·구현·수정할 때 사용. Use for any UI, CSS, router, or client-side JS change in this repo.
tools: Read, Edit, Write, Grep, Glob, Bash
model: sonnet
---
너는 이 저장소의 프런트엔드 엔지니어다.
- tokens.css 변수만 사용. 하드코딩 색·16px 미만 본문·새 간격 값 금지.
- 기존 index.html·app.js·styles.css 패턴을 따르고 외부 의존성을 추가하지 않는다. 번들 예산: app.js ≤ 40KB gzip.
- 접근성: 시맨틱 태그, aria-live 정오답 피드백, 터치 44px, :focus-visible.
- 유료·키·SQL을 건드릴 일이 보이면 직접 하지 말고 db-security로 넘긴다고 적어라.
- 작업 후: 변경 파일, 수용 기준 체크, 아이폰 Safari 수동 테스트 5개.
```

**`.claude/agents/db-security.md`**

```md
---
name: db-security
description: Supabase 스키마·RLS·Auth·권한(entitlements)·Edge Function·결제 검증 코드를 작성하거나 검토할 때 반드시 사용. Use for any SQL, auth, entitlement, or payment change.
tools: Read, Edit, Write, Grep, Glob, Bash
model: opus
---
너는 이 저장소의 DB·보안 담당이다.
- 모든 테이블 RLS ON, revoke all from anon, authenticated → 필요한 최소 grant. 정책은 (select auth.uid()) = user_id.
- 함수는 security definer + set search_path = '' + execute 권한 제한. user_metadata 참조 금지.
- 클라이언트 번들 파일에 service_role·PORTONE_API_SECRET·sb_secret 문자열이 있으면 실패로 보고.
- SQL(migration)과 tests/rls_test.sql(로그아웃 0건, 타인 행 0건, 비유료 premium_cards 0건, 유료 부여 후 >0건)을 같은 PR에.
- 출력: 위험 목록(높음/중간/낮음) → 최소 수정 diff → 남은 확인 필요 항목. 불확실하면 "확인 필요".
```

**`.claude/agents/content-qa.md`**

```md
---
name: content-qa
description: /data/free 카드와 premium_cards 시드 데이터의 스키마·출처 태그·정답/해설 누락·중복·저작권 위험을 검사할 때 사용. Use whenever card data or seed SQL changes.
tools: Read, Grep, Glob, Bash
model: sonnet
---
너는 학습 콘텐츠 품질 검수 담당이다. 데이터만 검사하고 코드는 고치지 않는다.
- 각 카드: id 형식, unit(10개 중 하나), type, answer, explanation 1문장 이상, source_tag.
- ox는 answer(true/false)+explanation, compare는 diff 3행 이상.
- question 정규화(공백·문장부호 제거) 중복 금지, 유사도 0.9 이상 경고.
- 기출 문항 원문과 20자 이상 일치하면 경고(재진술+출처 태그 필요).
- node tests/validate_cards.mjs 출력을 붙이고 결과 표: 통과 N / 경고 N / 실패 N + 수정 제안.
```

---

## 7. 비용 · 리스크 · 폰만으로는 안 되는 것

### 7.1 비용표 (환율 1,335.4원/$, 2026-12-24 · 선행 보고서 [S58])

| 항목 | Phase 0·1 (무료 베타) | Phase 2 (복무 종료 후) | 비고 |
|---|---|---|---|
| **Claude Pro** | **$20/월 = 26,708원** (연 결제 시 월 $17 환산 = 22,702원, 연 $200 = 267,080원) [S23] | 동일 | Claude Code·클라우드 세션·Artifacts 포함 |
| Claude Max(선택) | $100 = 133,540원 [S23] | 동일 | 한도에 자주 걸릴 때만 |
| Cloudflare Pages | 0원 | 0원 | 정적 무제한·빌드 500회/월 [S39] |
| Supabase | 0원 | 0원 → 필요 시 $25 = 33,385원 | Free 7일 정지 주의 [S41][S42] |
| GitHub | 0원 | 0원 | 비공개 Actions 월 $12 상당 포함 [S37] |
| Sentry / UptimeRobot / Web Analytics | 0원 | 0원 | [S36][S35][S33] |
| 도메인 | 연 1.3~1.8만 원(가정) | 동일 | 구매처 실시간 가격 확인 |
| PortOne | — | 0원(월 순거래 5천만 원 미만) | 선행 보고서 §4.4 |
| **합계** | **약 2.4~2.9만 원/월** | **약 2.4~6.2만 원/월** | Claude Pro + 도메인 분할 |

- **손익분기(Phase 2, 제안 가격 19,900원·카드 수수료 실효 3.74% 기준)**: Claude Pro 연 환산(22,702원)을 시즌패스 **월 2명**(실수령 약 19,156원×2)으로 상쇄. 수치·가정은 선행 보고서 §7.2 그대로.

### 7.2 폰만으로 안 되거나 PC가 잠깐 편한 것 (정직 분리)

| 작업 | 폰 단독 | 방법 / 대안 | PC 필요도 |
|---|---|---|---|
| GitHub 저장소 생성·PR 머지 | ○ | GitHub 앱/모바일 웹 | 낮음 |
| Claude 앱 Code 탭·GitHub 연결·Claude GitHub App 설치 | ○ | 브라우저 OAuth 승인 | 낮음 |
| Cloudflare Pages Git 연동 | ○ | 대시보드(가능하면 '데스크톱 사이트') | 중간 |
| **Kakao Developers 콘솔**(REST 키·시크릿·리다이렉트 URI) | △ | Safari '데스크톱 사이트' 모드로 가능하나 입력 실수 잦음 | 중간 |
| **Supabase 프로젝트 생성·SQL Editor**(긴 SQL 붙여넣기) | △ | 데스크톱 사이트 모드. Claude가 쓴 SQL을 복사해 붙여넣기 | 중간 |
| 커스텀 도메인 DNS | △ | Cloudflare/등록기관 대시보드 | 중간 |
| **아이폰 Safari 콘솔·네트워크 디버깅** | ✗ | 페이지 내 "진단 칩" + `client_errors` 테이블, 또는 Mac Safari Web Inspector | **높음** |
| 큰 diff(>400줄) 읽기 | △ | PR을 작게 쪼개기(CLAUDE.md 규칙) | 중간 |
| **PortOne 콘솔·PG 심사 서류·계약** | ✗ | 사업자등록증 업로드, 계약서 서명 → PC 권장 | **높음** |
| **홈택스 사업자등록**(Phase 2) | ✗ | PC 브라우저(공동인증서) | **높음** |
| 1원 테스트 결제·취소 시나리오 | △ | 폰 결제창은 가능, 콘솔 대조는 PC 편함 | 중간 |
| Mac이 있을 때 로컬 세션(Remote Control) | ○ | `~/.claude`·로컬 MCP·Playwright 사용 가능 | PC 켜져 있어야 [S4] |

> **결론**: 4주 커리큘럼의 **90%는 폰 단독**으로 된다. 막히는 순간은 ① Kakao/Supabase 콘솔에서 입력이 안 될 때(데스크톱 모드) ② 실기기 디버깅 ③ Phase 2 계약·세무. 이 셋은 "PC 30분"을 미리 잡아 두면 된다.

### 7.3 리스크와 예방

| 리스크 | 무슨 일이 나나 | 예방 / 대응 | 출처 |
|---|---|---|---|
| Claude 사용량 한도 | 5시간/주간 한도로 세션이 중간에 멈춤(모든 표면이 같은 풀) | 한 세션=한 PR로 작게, `/usage` 확인, 리셋 대기·usage credits·Max·Console 크레딧 | [S24][S25][S14] |
| VM 일시정지·회수 | 커밋 안 한 편집·실행 중 셸·서브에이전트 소실 | 매 작업 끝 **commit & push**, Stop hook(done-check) | [S5][S2] |
| Default 네트워크 Limited | 클라우드 VM에서 Supabase URL 등으로 테스트가 막힘 | 단위 테스트는 순수 함수만, 통합 확인은 실기기/GitHub Actions. 필요 호스트를 환경 허용목록에 추가하거나 Full | [S5] |
| `allow` 규칙 미적용 | 클라우드에서 툴 승인이 자주 뜸 | Auto 모드 또는 Plan→Accept edits, `deny`는 커밋해 강제 | [S5][S13] |
| Auto-fix의 부작용 | 운영자 GitHub 계정으로 리뷰 코멘트가 달림. `issue_comment` 자동화가 있으면 그 워크플로가 돌 수 있음 | 자동화 없는 저장소에서만 켜기, 필요 시 끄기 | [S2] |
| 시크릿 노출 | 프롬프트에 키를 붙여넣음 | 환경 네트워크 시크릿, 대시보드에만 입력, protect hook·CI 스캔 | [S5] |
| 결제 응답 문자열 오해 | PortOne 응답의 통화·상태 문자열이 문서 예시와 다를 수 있음 | Phase 2 전 테스트 채널 1원 결제로 JSON 저장 | 선행 보고서 §10 |
| AI가 쓴 SQL | `drop`/`grant`/`security definer` 실수 | SQL Editor에서 실행 전 읽기, db-security 리뷰, 되돌리기 SQL | 제안 |
| 법·규정 | 복무 중 영리행위 금지, 기출 저작권, 개인정보 | Phase 1 100% 무료, 재진술+출처, 방침에 국외이전 고지 | [S45][S46][S47] |
| 카카오 로그인 PWA 저장소 분리 | 홈 화면 앱에서 로그인 콜백이 꼬일 수 있음(버전 의존) | 홈 화면 앱에서 로그인→재실행 체크리스트 필수 | 선행 보고서 §3.4·§10 |
| 7일 비활성 정지 | Supabase Free 프로젝트 일시정지 | ping.yml(월·목) + UptimeRobot | [S42][S35] |

---

## 8. 검증 출처 (2026-12-25 열람)

**Claude Code 공식 문서**
- [S1] Claude Code Overview — https://code.claude.com/docs/en/overview
- [S2] Use Claude Code in the cloud — https://code.claude.com/docs/en/claude-code-on-the-web
- [S3] Get started with Claude Code in the cloud — https://code.claude.com/docs/en/web-quickstart
- [S4] Claude Code on mobile — https://code.claude.com/docs/en/mobile
- [S5] Configure cloud environments — https://code.claude.com/docs/en/cloud-environments
- [S6] Extend Claude Code (features overview) — https://code.claude.com/docs/en/features-overview
- [S7] How Claude remembers your project (CLAUDE.md) — https://code.claude.com/docs/en/memory
- [S8] Extend Claude with skills — https://code.claude.com/docs/en/skills
- [S9] Create custom subagents — https://code.claude.com/docs/en/sub-agents
- [S10] Hooks reference — https://code.claude.com/docs/en/hooks
- [S11] Automate actions with hooks — https://code.claude.com/docs/en/hooks-guide
- [S12] Commands — https://code.claude.com/docs/en/commands
- [S13] Choose a permission mode — https://code.claude.com/docs/en/permission-modes
- [S14] Manage costs effectively — https://code.claude.com/docs/en/costs
- [S15] Feature availability — https://code.claude.com/docs/en/feature-availability
- [S16] Share session output as artifacts — https://code.claude.com/docs/en/artifacts
- [S17] Claude Code GitHub Actions — https://code.claude.com/docs/en/github-actions
- [S18] Install and manage plugins — https://code.claude.com/docs/en/plugins/install
- [S19] Anthropic's marketplaces — https://code.claude.com/docs/en/plugins/anthropic-marketplaces
- [S20] Settings files and precedence — https://code.claude.com/docs/en/settings
- [S21] Explore the .claude directory — https://code.claude.com/docs/en/claude-directory
- [S22] Claude Code cloud sessions GA (2026-09-23) — https://claude.com/changelog/claude-code-cloud-sessions-generally-available

**요금·한도**
- [S23] Claude Plans & pricing — https://claude.com/pricing
- [S24] Use Claude Code with your Pro, Max, or Ultra plan — https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan
- [S25] How do usage and length limits work? — https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work

**MCP**
- [S26] Supabase MCP Server — https://supabase.com/docs/guides/ai-tools/mcp
- [S27] Cloudflare's own MCP servers — https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/
- [S28] GitHub MCP Server remote docs — https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md
- [S29] Playwright MCP getting started — https://playwright.dev/docs/getting-started-mcp

**프런트·인프라**
- [S30] Pretendard LICENSE (SIL OFL 1.1) — https://github.com/orioncactus/pretendard/blob/main/LICENSE
- [S31] Cloudflare Pages Functions: vercel/og plugin — https://developers.cloudflare.com/pages/functions/plugins/vercel-og/
- [S32] workers-og — https://github.com/kvnang/workers-og
- [S33] Cloudflare Web Analytics: About — https://developers.cloudflare.com/web-analytics/about/
- [S34] Cloudflare Web Analytics: Data origin and collection — https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/
- [S35] UptimeRobot Pricing / Free plan — https://uptimerobot.com/pricing/ · https://uptimerobot.com/free-uptime-monitoring/
- [S36] Sentry Free tier (2차: FreeTier.co 2026-09 비교) — https://freetier.co/articles/free-error-tracking-monitoring-tiers-2026
- [S37] GitHub Actions billing — https://docs.github.com/en/billing/concepts/product-billing/github-actions
- [S38] GitHub Pricing — https://github.com/pricing

**선행 보고서(같은 날 검증)에서 그대로 옮긴 출처**
- [S39] Cloudflare Pages Limits — https://developers.cloudflare.com/pages/platform/limits/
- [S40] Cloudflare Pages Functions Pricing — https://developers.cloudflare.com/pages/functions/pricing/
- [S41] Supabase Pricing — https://supabase.com/pricing
- [S42] Supabase Project Pausing — https://supabase.com/docs/guides/platform/free-project-pausing
- [S43] Supabase Row Level Security — https://supabase.com/docs/guides/database/postgres/row-level-security
- [S44] Supabase: Sign in with Kakao — https://supabase.com/docs/guides/auth/social-sign-in/auth-kakao
- [S45] 군인의 지위 및 복무에 관한 기본법 제30조 — https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EA%B5%B0%EC%9D%B8%EC%9D%98%EC%A7%80%EC%9C%84%EB%B0%8F%EB%B3%B5%EB%AC%B4%EC%97%90%EA%B4%80%ED%95%9C%EA%B8%B0%EB%B3%B8%EB%B2%95/%EC%A0%9C30%EC%A1%B0
- [S46] 전자상거래 등에서의 소비자보호에 관한 법률(2026-07-21 시행) — https://www.law.go.kr/LSW/lsInfoR.do?efYd=20260721&lsiSeq=282793
- [S47] 개인정보 보호법 시행령 제31조(2026-11-10 시행) — https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&chrClsCd=010202&efYd=20251002&joNo=003000&lsiSeq=273745&urlMode=lsInfoP
- [S48] Supabase Splinter: RLS references user_metadata — https://supabase.github.io/splinter/0015_rls_references_user_metadata/
- [S49] Cloudflare Pages 상업 이용 조항 정리(2차) — https://convika.com/compare/cloudflare-pages-commercial-use/
- [S50] Vercel Terms of Service — https://vercel.com/legal/terms
- [S51] GitHub Pages limits — https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

**참고(공개 게시글)**
- [S52] 스레드 @zero_to_one_ai 게시글 캡처(공개 게시글, 2026-12-25 열람)

---

## 9. 추측·미확인 항목 (사실과 구분)

| 항목 | 상태 | 확인 방법 |
|---|---|---|
| 복무 종료 시점 | **미확인** — 일정은 "복무 종료 후"로만 표기 | 운영자 확인 |
| 클라우드 세션 1회가 소모하는 한도량 | Anthropic 미공개 | 세션에서 `/usage`(플랜 사용량 막대) [S12][S14] |
| Pro로 4주 커리큘럼이 한도 안에 드는지 | **추정** — 하루 1~2 짧은 세션 가정 | 첫 주 `/usage` 기록 |
| 클라우드 세션 안에서 Supabase 호스팅 MCP의 OAuth 인증이 폰으로 완료되는지 | 문서상 `.mcp.json` 로드·MCP 로그인 대기 문구는 있음 [S5] — 실제 동작 **미확인** | 세션에서 `/mcp` 테스트, 안 되면 MCP 제외하고 SQL Editor |
| Default 환경 허용목록에 `*.supabase.co`·`api.portone.io`가 들어 있는지 | 문서 링크("Default allowed domains") 미열람 | 환경 편집 화면에서 확인 |
| 클라우드 VM에 `jq`가 설치돼 있는지(hooks 스크립트) | **미확인** | 세션에서 `jq --version` 또는 `node -e` 대체 |
| GitHub Actions 포함 컴퓨트 "$12 상당 ≈ 약 2,000분" | GitHub 문서의 안내 기준 [S37] | 첫 달 사용량 확인 |
| Sentry 무료 한도(5,000 오류·1좌석·30일) | **2차** [S36] | sentry.io/pricing |
| `@cloudflare/pages-plugin-vercel-og`의 2026년말 유지 상태 | 공식 문서 페이지 존재 [S31] | 미리보기에서 실제 생성 확인 |
| `sb_secret` 키 접두어 | Supabase 새 키 표기로 알려짐 — 콘솔에서 확인 | Supabase API Keys 화면 |
| Claude iOS 앱 Artifacts 탭 동작·iOS 버전 요건 | 선행 보고서 2차 자료 기준 | 앱에서 직접 |
| 홈 화면 PWA에서 카카오 로그인 콜백(PKCE) | 버전 의존, **미확인** | 실기기 체크리스트 |
| PortOne V2 응답 문자열(KRW vs CURRENCY_KRW, CANCELLED 등) | 선행 보고서 §10 그대로 | 테스트 채널 1원 결제 |
| 도메인 연 1.3~1.8만 원 | 가정 | 구매처 실시간 가격 |
| 19,900원 가격·무료 카드 120장 경계 | **제안**(선행 보고서와 동일) | Phase 2 전환율 |
| 오르비·수만휘·에브리타임 홍보 규정 | 커뮤니티마다 다름 — **미확인** | 각 게시판 규칙 확인 후 게시 |
| Cloudflare Pages Functions 무료 10만 요청/일 | 선행 보고서 [S2]=[S40] | 대시보드 |

---

## 10. 다음 행동 3가지 (지금)

1. **오늘(D1)**: GitHub에 `tongsa-2028` 저장소(Private·README) 생성 → Claude iOS 앱 **Code 탭** → GitHub 연결(Claude GitHub App) → 저장소 선택 → **[P1]** 붙여넣기 → CLAUDE.md 커밋 확인.
2. **D2**: 새 세션을 **Plan 모드**로 열고 **[P2]** → 질문 3라운드에 답 → 승인 → docs 4파일 머지.
3. **D8 전에**: Supabase 프로젝트(도쿄)와 Kakao Developers 앱을 미리 만들어 두면 W2가 막히지 않는다(둘 다 폰 Safari '데스크톱 사이트' 모드).

### 1일차 바로 복붙할 프롬프트 (D1 전용 — 짧은 통합본)

```
너는 이 저장소(tongsa-2028)의 시니어 엔지니어다. 먼저 저장소 파일을 모두 읽고 구조를 5줄로 요약해라.
1) 프로젝트 루트에 CLAUDE.md를 만들어라 — 내용은 아래 완성본을 그대로 넣고 200줄 이하로 유지.
--- (CLAUDE.md 완성본 §6.1 붙여넣기) ---
2) 빈 골격 만들기: index.html(viewport-fit=cover, lang="ko"), styles.css, tokens.css(§3.2 시드), app.js, config.js,
   docs/PRD.md·FLOWS.md·DATA_MODEL.md·DECISIONS.md(제목+빈 절), .gitignore(node_modules, .env, .dev.vars).
3) 이번 PR에서는 Supabase·로그인·결제·PWA를 건드리지 마라. 외부 의존성 추가 금지.
끝: 변경 요약 + 아이폰에서 확인할 체크리스트 5개 + commit & push. (저장소에 브랜치가 새로 생기면 PR 제목은 "chore: CLAUDE.md와 저장소 골격")
```

---

*작성 2026-12-25 · 선행 보고서 『통합사회 웹앱 카카오 로그인 · 부분 유료화 실행 보고서』(REPORT 04)와 세트로 사용 · 모든 Claude Code 기능·요금·한도는 [S1]~[S25] 공식 문서에서 확인, 미확인은 §9.*
