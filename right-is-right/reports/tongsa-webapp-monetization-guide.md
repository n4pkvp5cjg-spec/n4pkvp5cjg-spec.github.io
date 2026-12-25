# 통합사회 웹앱 — 카카오 로그인 · 부분 유료화 실행 보고서

> **대상** 2028학년도 수능 통합사회 학습 웹앱 「통사 탐라」 차기 버전(운영자 1인 · iPhone 전용 개발)
> **기준일** 2026-12-25 (KST) · 모든 요금·정책은 이 날짜에 공식 문서를 열어 확인한 값이며, 달러 환산은 2026-12-24 한국은행 원/달러 1,335.4원 기준 [S58]
> **표기 규칙** `[S숫자]` = 문서 끝 "검증 출처"의 URL. **확인** = 1차 공식 문서에서 직접 확인, **2차** = 신뢰할 만한 제3자 글에서만 확인, **제안/추정** = 보고서 작성자의 판단이며 사실이 아님.

---

## 0. 30초 요약 — 핵심 결론 5줄

1. **스택은 Cloudflare Pages(무료) + Supabase Free(Kakao Auth·Postgres RLS) + Phase 2에 PortOne V2 결제**다. tongsax가 쓰는 Vercel Hobby는 약관이 "personal or non-commercial use"만 허용하고 Hobby 콘텐츠를 AI 학습에 쓸 수 있다고 명시하므로, 유료화하는 순간 쓰면 안 된다(Pro 월 $20 필요) [S4][S5]. 지금 「통사 탐라」가 있는 GitHub Pages도 "온라인 사업·상업 SaaS 호스팅 금지" 조항이 있어 유료화 때는 부적합하다 [S8][S9]. **Cloudflare Pages 무료는 비상업 조항이 없고 정적 요청이 무제한**이다 [S1][S2][S3].
2. **카카오 로그인은 Supabase 내장 Kakao provider로 붙인다.** 카카오 REST API 키 + Client Secret + 리다이렉트 URI `https://<project-ref>.supabase.co/auth/v1/callback` [S13]. 닉네임·프로필 사진만 받으면 **비즈앱 전환이 필요 없고, 이메일 없이 가입**하도록 Supabase에서 "Allow users without an email"만 켜면 된다. 이메일이 필요할 때만 "개인 개발자 비즈 앱"(사업자등록번호 없이 본인인증+약관동의)으로 전환한다 [S16][S17]. ⚠️ `scope`에 `account_email`을 넣는 순간 비즈앱이 아니면 **KOE205로 로그인이 아예 실패**한다 [S18][S19].
3. **유료 콘텐츠는 절대 정적 JS에 넣지 않는다.** tongsax는 236개 글 전체(약 150KB)를 `posts.js`에 넣어 배포하므로, 그 구조로 유료화하면 개발자도구로 100% 유출된다. 무료 카드는 정적 파일, **유료 카드는 Supabase 테이블 + RLS(`entitlements`가 살아 있을 때만 SELECT)**. 유료 여부는 사용자가 수정할 수 있는 `user_metadata`가 아니라 **서버만 쓰는 `entitlements` 테이블(또는 `app_metadata`)**로 판정한다 [S14][S15]. 결제 검증·권한 지급은 Supabase Edge Function(service_role)에서 PortOne 결제 단건 조회 + 웹훅 서명 검증 후 기록한다 [S27][S28].
4. **지금은 "무료 베타"만 한다.** 군인은 군무 외 영리행위가 금지된다(군인복무기본법 제30조) [S37]. → **Phase 1(복무 중): 결제·광고·후원·스폰서 전부 없는 100% 무료 베타**로 사용자와 학습 데이터를 모으고, **Phase 2(복무 종료 후): 사업자등록(간이과세) → PG 계약 → 유료 스위치 ON**. 유료화 때 비용은 카드 수수료 3.4%+VAT(일반 등급) [S22], PortOne Free(월 순거래 5천만 원 미만 0원) [S24], 추천패키지로 PG 가입비 0원 [S25]. 통신판매업 신고는 **간이과세자면 면제** [S30], 디지털 콘텐츠 청약철회 제한은 **고지 + 시험 사용(무료 카드) 제공**을 갖춰야 효력이 있다 [S31][S32].
5. **폰 전용 개발은 Claude Pro(월 $20, 연 $17)**를 추천한다 [S47]. iOS Claude 앱의 **Code 탭 = 클라우드 세션**(GitHub 저장소를 Anthropic 서버에서 클론→수정→테스트→PR 생성, CI 실패 자동 수정)이고 **Artifacts**로 UI 초안을 폰에서 바로 미리보기·편집할 수 있다 [S45][S46][S48]. 대안은 ChatGPT Plus($20)의 **Codex Cloud**(모바일에서 클라우드 작업 시작·계속, 단 Free/Go는 클라우드 미포함) [S49][S50]. 두 도구 모두 GitHub PR을 만들고, **main 머지 → Cloudflare Pages 자동 배포**로 이어진다. 폰에서는 github.dev(브라우저 VS Code)로 긴급 수정, GitHub Codespaces(무료 월 120 core-hours)는 필요할 때만 [S53][S54].

---

## 1. 벤치마크 해부 — tongsax와 「통사 탐라」는 지금 어디에 있나

### 1.1 tongsax (몽쌤 @mongs.zip) — 공개 파일을 직접 열어 본 결과 (2026-12-25)

| 항목 | 확인 내용 |
|---|---|
| 호스팅 | `tongsax.vercel.app` (Vercel) |
| 프론트 | `index.html` 약 57KB, Pretendard CDN, 바닐라 JS |
| `config.js` | Supabase URL + **publishable key**만 있음(168바이트). publishable key는 공개 전제 값이라 정상 |
| `posts.js` | **약 150KB, 글 236개**(개념 76 + OX 160), 단원 10개, 가상 계정 11개 — **전체 콘텐츠가 정적 파일** |
| `legal.js` | 개인정보처리방침·이용약관 (시행일 2026-12-24) |
| 로그인 | Supabase `signInWithOAuth({ provider: "kakao", queryParams: { scope: "profile_nickname profile_image" } })` — **이메일 미요청** |
| DB | `profiles`(닉네임·아바타 upsert), `study_progress`(**saved, liked, ox_pick을 한 행 JSON에 통째로** upsert) |
| 로그아웃/초기화 | `signOut()`, `study_progress` delete |
| PWA | `manifest`·`serviceWorker`·`theme-color` **0건** (검색 결과 없음) |
| 결제 | `pay`·`payment`·`유료`·`구독` **0건** (아직 없음) |

**tongsax의 강점**: ① 카카오 로그인 + 클라우드 동기화라는 "계정" 뼈대를 벌써 갖췄다. ② OX 160문항에 `examSources`(예: 2025년 6월 고1 학평 1번) 출처 태그가 붙어 있다. ③ 댓글(replies)로 해설을 다는 SNS 감성. ④ 개인정보처리방침·약관을 공개 파일(`legal.js`)로 뺐다. ⑤ 출시가 **2026-12-24**로 사실상 하루 전이다.

**tongsax의 약점(「통사 탐라」가 이겨야 할 곳)**:

1. **콘텐츠 전체가 `posts.js`에 있다** → 유료 카드를 하나라도 여기 넣으면 누구나 `tongsax.vercel.app/posts.js`를 열어 전체를 받는다. 유료 잠금은 "로그인 화면"이 아니라 "데이터 위치"에서 결정된다.
2. **진도가 `{saved, liked, ox_pick}` 한 덩어리** → 카드별 "몇 번 틀렸는지·언제 다시 볼지·얼마나 걸렸는지"가 없어 **간격반복·오답 재출제·취약점 분석**이 불가능하다. 기기 두 대로 동시에 풀면 마지막 저장이 덮어쓴다(last-write-wins).
3. **PWA가 없다** → 홈 화면 앱, 오프라인, 알림, 스플래시 없음.
4. **호스팅 약관**: Vercel Hobby는 비상업 전용이고 Hobby 고객 콘텐츠를 AI 학습에 사용할 수 있다고 약관에 적혀 있다 [S4]. 유료화하면 Pro($20/월)로 올려야 한다 [S5][S7].
5. **법·상거래 문서**: 개인정보처리방침에 국외이전(Supabase·Vercel은 미국) 고지가 들어갔는지 확인되지 않았고, 유료화용 청약철회·환불·사업자 정보 표시는 당연히 아직 없다.

### 1.2 「통사 탐라」 120카드 프로토타입 (2026-12-21 배포) — 공개 파일 확인 결과

| 항목 | 확인 내용 |
|---|---|
| 배포 | GitHub Pages 공개 배포본 (2026-12-21, 운영자 개인 계정 주소) |
| 구조 | **단일 `index.html` 약 198KB** (HTML+CSS+JS 인라인) |
| 콘텐츠 | 120카드 = 핵심 28 + 박봄 49 + 2028 평가원 예시 25 + 고빈출 선지 18 |
| 기능 | X/인스타 뷰 전환, 스토리 바 14, 멘션 댓글 퀴즈, 오답 노트, 릴스 탭, 랜덤 퀴즈, 북마크, 직접 쓴 글 |
| 저장 | **localStorage만** (로그인·서버·fetch 0건) |
| PWA | manifest·service worker 0건 |
| 장점 | tongsax에 없는 차별 설계 자산: **탐라(타임라인) 3회독 컨셉**, 게시글 작성, 스토리, 릴스 |

**진단**: 지금의 「통사 탐라」는 "콘텐츠·UX 프로토타입"은 tongsax보다 넓지만, **계정·동기화·학습 알고리즘·PWA·유료 구조가 전부 없다**. 다음 버전은 tongsax의 장점(계정 뼈대, 출처 태그, 법적 문서 분리)을 가져오고 다섯 곳에서 이기면 된다.

### 1.3 "tongsax 초월" 목표 비교표

| 축 | tongsax | 통사 탐라(현재) | 2028 차기 목표 |
|---|---|---|---|
| 로그인 | 카카오(Supabase) | 없음(localStorage) | 카카오(Supabase) + 이메일 미수집 |
| 콘텐츠 | 정적 236글(전부 공개) | 정적 120카드 | **무료 정적 + 유료 DB(RLS)** |
| 진도 저장 | 한 행 JSON | 브라우저만 | 카드별 상태 + 시도 로그(append-only) |
| 복습 | 없음 | 랜덤·오답만 | **간격반복(SM-2/FSRS) + 오답 큐** |
| 취약점 분석 | 없음 | 오답 노트 | 단원·개념별 정답률 히트맵 + 약점 3개 추천 |
| 모의고사 | 없음 | 없음 | 10문항 타이머 + 채점 + 해설 |
| PWA·오프라인 | 없음 | 없음 | manifest + SW + 홈 화면 설치 안내 |
| 알림 | 없음 | 없음 |(Phase 1 선택) 웹 푸시는 홈 화면 앱만 [S55] |
| 유료 잠금 | 없음 | 없음 | entitlement + paywall(Phase 2) |
| 분석 | 없음 | 없음 | Cloudflare Web Analytics(쿠키 없음) |
| 법적 문서 | 방침·약관 | 없음 | 방침(국외이전 포함)·약관·환불 정책 |
| 호스팅 | Vercel(비상업 한도) | GitHub Pages(상업 SaaS 금지) | **Cloudflare Pages(상업 허용)** |

---

## 2. 아키텍처와 보안

### 2.1 목표 아키텍처 (Phase 1 → Phase 2)

**Phase 1 — 무료 베타(복무 중, 지금~복무 종료 전)**

```
[iPhone Safari / 홈 화면 PWA]
   │  정적 파일(HTML/CSS/JS/manifest/sw)
   ▼
[Cloudflare Pages (무료)]
   │  supabase-js로 직접 REST/Auth 호출 (publishable key)
   ▼
[Supabase Free — 도쿄/싱가포르 리전]
   ├─ Auth: Kakao OAuth (PKCE)
   ├─ Postgres: profiles · card_state · attempts · posts · (premium_cards 미공개)
   └─ RLS: 모든 테이블에 사용자 본인 행만
   ▲
   └─ 카카오 OAuth: kauth.kakao.com → https://<ref>.supabase.co/auth/v1/callback
```

**Phase 2 — 부분 유료화(복무 종료 후)**

```
[브라우저] ── PortOne.requestPayment() ──▶ [PortOne 결제창 → PG → 카드/카카오페이]
[브라우저] ── paymentId ──▶ [Supabase Edge Function: create-order / verify-payment]
                                   │ ① 주문(pending) 생성(금액은 서버의 products가 결정)
                                   │ ② GET https://api.portone.io/payments/{paymentId}
                                   │    status=PAID · amount.total=주문금액 대조
                                   │ ③ service_role로 orders=paid + entitlements=active
PortOne ── 웹훅(Transaction.Paid/Cancelled) ──▶ [Edge Function: portone-webhook]
                                   │ 서명 검증(Standard Webhooks) → ② 다시 조회 → 반영
[브라우저] ── premium_cards SELECT ──▶ RLS: has_active_entitlement()일 때만 행 반환
```

**핵심 불변식(절대 깨지 말 것)**

- `service_role` 키와 PortOne API Secret은 **Edge Function의 Secret 환경변수에만** 둔다. 클라이언트 JS에는 절대 넣지 않는다 [S14].
- 클라이언트가 보내는 "유료임/금액"은 **절대 신뢰하지 않고** 서버(Edge Function)가 PortOne에 다시 조회해 대조한다 [S27].
- 유료 콘텐츠의 원본은 **정적 번들에 없다**. (무료 카드는 정적, 유료 카드는 DB.)

### 2.2 호스팅·백엔드 비교 (2026-12-25 확인)

| | Cloudflare Pages Free | Vercel Hobby / Pro | GitHub Pages Free | Supabase Free / Pro |
|---|---|---|---|---|
| 비용 | $0 | Hobby $0 / **Pro $20/월** | $0 (public repo) | $0 / **$25/월** |
| 상업 이용 | **금지 조항 없음**(사업 가능) [S3] | Hobby **비상업 전용**(ToS §4), Pro 가능 [S4][S5] | **온라인 사업·상업 SaaS 금지**; 기부 버튼·크라우드펀딩 링크는 허용 [S8][S9] | 허용(제한 없음) |
| 정적 한도 | 정적 요청 **무료·무제한**, 빌드 500회/월, 파일 2만 개, 파일당 25MiB, 커스텀 도메인 100, 프로젝트 100 [S1][S2] | Hobby: 전송 100GB·CDN요청 100만·함수 100만/월 [S6] | 사이트 1GB, 대역폭 100GB/월 소프트, 빌드 10회/시 소프트 [S8] | Free: MAU 50,000, DB 500MB/프로젝트, egress 5GB, 스토리지 1GB, Edge Function 50만 회/월, 활성 프로젝트 2개 [S10][S12] |
| 서버 함수 | Pages Functions 10만 요청/일(Workers 무료와 공유) [S2] | 함수 100만/월(Hobby) [S6] | 없음 | Edge Functions 50만/월(Free) [S12] |
| 함정 | **무료 서비스에서 카드번호 직접 수집 금지** → PG 결제창 리다이렉트만 [S3] | ToS: Hobby 고객 콘텐츠를 **AI 학습에 사용할 수 있음** [S4]; 비상업 조항 위반 시 프로젝트 중단 가능 | Pages 플랜을 유료로 올려도 상업 금지가 풀리지 않음(별도 조항) [S9] | Free는 **비활성 7일 후 일시정지**(하루 몇 요청이면 유지, 복구 창 1년) [S11]; Pro는 정지 없음 [S10] |

- **Pro로 갈 시점**: Vercel은 유료화 첫날 Pro($20 ≈ 26,700원). Cloudflare Pages는 무료로 충분하므로 "빌드 500회/월"이 부족해질 때만 Pro(빌드 5,000회) [S1].
- **Supabase Upgrade 시점**: Free의 일시정지가 신경 쓰이거나, DB 500MB/egress 5GB/MAU 5만 중 하나에 가까워지거나, 유료 고객이 생기는 순간 Pro($25 ≈ 33,375원)로 올리는 것을 권장 [S10][S11]. Pro는 100k MAU, 프로젝트당 디스크 8GB, egress 250GB, 스토리지 100GB, Edge Function 200만/월, **정지 없음**.
- **GitHub Pages는 Phase 1(무료 베타)까지는 그대로 쓸 수 있다**(수익 없음 → 상업 SaaS 아님). 유료 결제를 붙이는 순간 Cloudflare Pages로 옮긴다. 이전은 같은 저장소를 Cloudflare Pages에 연결하면 끝이고, 기존 주소는 301 리다이렉트를 걸 수 있다.
- 2차(10월~11월 자료)에 의하면 Cloudflare의 $0 플랜 소개 문구가 "personal or hobby projects"라고 적혀 있어 해석 여지가 있지만, Self-Serve Subscription Agreement 자체에는 비상업 제한이 없다 [S3]. 유료 고객이 붙으면 Cloudflare Pages Pro를 고려해도 된다(빌드 5,000회/월·동시 빌드 5 [S1]).

### 2.3 데이터 모델

**Phase 1 (무료 베타)**

| 테이블 | 역할 | 쓰기 주체 | 비고 |
|---|---|---|---|
| `profiles` | 닉네임·아바타 | 본인(RLS) | 카카오 메타데이터에서 |
| `card_state` | 카드별 복습 상태(box, ease, interval_days, due_at, reps, lapses, bookmarked) | 본인 | PK(user_id, card_id) |
| `attempts` | 풀이 로그(정오답·선택·확신도·모드·시각) | 본인 insert만 | **append-only** (수정·삭제 권한 없음) |
| `posts` | 학습자가 쓴 암기 트윗 | 본인 | 필요 시 |
| `premium_cards` | 유료 카드 원문 | (관리자만) | Phase 1엔 비어 있음 |

**Phase 2 (유료)**

| 테이블 | 역할 | 쓰기 주체 |
|---|---|---|
| `products` | 상품·가격(서버의 단일 진실) | 관리자 |
| `orders` | 주문(pending→paid→refunded), `payment_id` unique | **Edge Function만** |
| `entitlements` | (user_id, product_id) 유효 권한 | **Edge Function만** |
| `premium_cards` | 유료 카드. RLS: `is_free OR has_active_entitlement()` | 관리자 |

### 2.4 보안 체크리스트 12개 (전부 "확인" 기준)

1. **노출된 스키마의 모든 테이블에 RLS를 켠다.** Supabase 문서: RLS가 꺼진 테이블은 grant가 있는 모든 role이 읽고 쓸 수 있고, 기존 프로젝트에서는 `public`의 새 테이블에 `anon`·`authenticated`가 **모든 권한을 자동으로 받는다**. 정책만 추가해서는 grant가 회수되지 않으므로 `revoke` → 필요한 것만 `grant` [S14].
2. **publishable(anon) 키는 노출 전제** — 보호는 RLS가 한다. `service_role`(secret) 키는 Edge Function의 Secret에만.
3. **`user_metadata`는 사용자 본인이 `supabase.auth.updateUser({ data })`로 수정할 수 있다** → RLS 정책·권한 판정에 절대 쓰지 않는다. 서버만 쓰는 `app_metadata` 또는 `entitlements` 테이블을 쓴다 [S14][S15].
4. **유료 콘텐츠는 번들에 금지**. RLS 밖에서도 "곧 출시" 카드만 노출하고 원문은 내려받지 않는다.
5. **함수는 `security definer` + `set search_path = ''` + `execute` 권한 제한**(anon 회수, authenticated만 부여).
6. **결제 금액은 서버의 `orders.amount`(products에서 계산)와 PortOne 조회 결과 `amount.total`을 대조** [S27].
7. **웹훅은 서명 검증(Standard Webhooks: `webhook-id`.`webhook-timestamp`.body를 HMAC-SHA256, `v1,` 서명, 시각 오차 5분) + PortOne API 재조회** [S28].
8. **멱등성**: `orders.payment_id` unique, 이미 `paid`면 종료. 웹훅은 같은 이벤트를 여러 번 보낼 수 있다 [S28].
9. **리다이렉트 화이트리스트**: `redirectTo`는 자기 도메인만 허용(오픈 리다이렉트 방지). Supabase의 Redirect URLs 허용목록에 없으면 Site URL로 떨어진다 [S13].
10. **카카오 Client Secret 활성화**, Supabase에는 Client Secret을 저장. REST API 키는 공개되어도 되지만 secret은 노출 금지 [S13].
11. **유출 억제(완전 차단은 불가)**: 유료 카드는 한 번에 전부 받지 못하게 페이지네이션, 응답에 사용자 ID 해시 워터마크, 비정상 요청 로그. 결제한 사용자의 스크린샷·복사는 기술로 막을 수 없다는 것을 전제로 약관(계정 공유 금지)으로 보완.
12. **RLS 정책 회귀 테스트**: 새 테이블마다 "로그아웃 상태에서 읽기 0건 / 다른 사용자 행 수정 0건 / 유료 아닌 사용자가 premium_cards 0건"을 확인하는 SQL을 남긴다.

### 2.5 웹훅·함수 함정 두 가지

- Supabase Edge Function은 기본적으로 JWT 검증(`verify_jwt=true`)이 켜져 있다. **PortOne이 보내는 웹훅에는 Supabase JWT가 없으므로**, 웹훅 함수만 `verify_jwt=false`로 두고 **대신 웹훅 서명 검증**으로 보호한다 [S28].
- `create-order`는 클라이언트가 금액을 보내게 하지 말고, 상품 ID만 받아 **서버의 `products.amount`로 주문을 만든다**. 그래야 1원 결제 조작이 원천 차단된다.
---

## 3. 카카오 로그인 실전 (Kakao Developers + Supabase Auth, 2026-12 기준)

### 3.1 먼저 정할 것 — "이메일을 받을 것인가?"

| | A안: 닉네임·프로필 사진만 (권장) | B안: 이메일까지 |
|---|---|---|
| 카카오 비즈앱 | **불필요** | 필요: **개인 개발자 비즈 앱** 전환(사업자등록번호 없이 가능) |
| 동의항목 | `profile_nickname`(필수), `profile_image`(선택) | + `account_email`(필수/선택) |
| Supabase 설정 | Kakao provider에서 **Allow users without an email = ON** | 이메일 필수값 채워짐 |
| 일치하는 앱 | tongsax가 이 방식 | 이메일 발송·계정 찾기·다른 소셜 로그인 연동 시 |
| 리스크 | 이메일로 계정 찾기·영수증 메일 불가(PG가 결제 알림 처리) | `scope`에 `account_email`을 넣었는데 비즈앱이 아니면 **KOE205로 로그인 실패** |

**권고: A안.** 통합사회 학습 앱은 이메일로 연락할 일이 거의 없고, 결제 영수증·알림은 PG(카드 매출전표·알림톡)가 처리한다. tongsax도 A안이다. 이메일이 꼭 필요해지면 그때 개인 개발자 비즈 앱으로 전환하면 된다(비즈앱 전환 중에도 기존 로그인은 끊기지 않는다는 데브톡 답변 [S18]).

**개인 개발자 비즈 앱 전환 조건(확인)** [S16][S17][S20]
- 앱 아이콘 등록 ([앱] > [일반])
- 앱 소유자(Owner) 카카오계정 **본인인증** ([계정 설정] > [본인인증])
- **카카오비즈니스 통합 서비스 약관** 동의
- → [앱] > [일반] > [비즈니스 정보] > [개인 개발자 비즈 앱] > **[개인 개발자 비즈 앱 전환]**
- 개인 개발자 비즈 앱에서 추가로 열 수 있는 동의항목은 **카카오계정(이메일) 하나뿐**. 전화번호·생일·성별·연령대 등은 **사업자등록번호가 있는 비즈 앱**만 "추가 기능 신청" 심사(영업일 3~5일)로 신청할 수 있다 [S19].
- 개인 개발자 비즈 앱은 비즈니스 채널 연결 불가(로그인에는 지장 없음) [S16].

### 3.2 설정 순서 (체크리스트)

**A. Kakao Developers**
1. [내 애플리케이션] → 애플리케이션 추가(앱 이름·사업자명·카테고리). **앱 아이콘 등록**(비즈앱 전환 시 필수).
2. [앱] > [플랫폼 키] > **REST API 키** 확인 → 이 값이 Supabase의 Client ID.
3. 같은 REST API 키 [수정]에서 **클라이언트 시크릿** 발급·**활성화**(사용함). → Supabase Client Secret.
4. **카카오 로그인 리다이렉트 URI**에 `https://<project-ref>.supabase.co/auth/v1/callback` 등록.
   - 규칙: 최대 10개, http/https 구분, **경로에 임의 파라미터 금지, 끝 슬래시까지 정확히 일치**해야 함 [S16].
5. [제품 설정] > [카카오 로그인] > **사용 설정 ON** (State ON). 동의항목에서 **닉네임 = 필수 동의, 프로필 사진 = 선택 동의**. `account_email`은 A안이면 **설정하지 않는다**.
6. (B안이면) 개인 개발자 비즈 앱 전환 → 동의항목에서 카카오계정(이메일)을 필수 또는 선택으로 설정.

**B. Supabase Dashboard**
7. Authentication > Sign In / Providers > **Kakao** → Enabled ON, Client ID(REST API 키)·Client Secret 입력, **Allow users without an email ON**(A안) → Save [S13].
8. Authentication > URL Configuration: **Site URL** = `https://<내 도메인>/`, **Redirect URLs**에 `https://<내 도메인>/**`(그리고 테스트용 `http://localhost:5173/**`) 추가. 여기에 없는 `redirectTo`는 무시되고 Site URL로 떨어진다 [S13].

**C. 클라이언트 코드 (supabase-js v2, tongsax와 같은 방식)**

```js
// config.js — 공개되어도 되는 값만
window.APP_CONFIG = {
  supabaseUrl: "https://<project-ref>.supabase.co",
  supabasePublishableKey: "sb_publishable_...", // anon/publishable은 공개 전제
};

// app.js
const sb = window.supabase.createClient(
  APP_CONFIG.supabaseUrl,
  APP_CONFIG.supabasePublishableKey,
  { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } }
);

let kakaoBusy = false;
async function signInWithKakao() {
  if (kakaoBusy) return;
  kakaoBusy = true;
  const { error } = await sb.auth.signInWithOAuth({
    provider: "kakao",
    options: {
      redirectTo: safeRedirectTo(),               // 아래 화이트리스트 함수
      queryParams: { scope: "profile_nickname profile_image" }, // 이메일 미요청(A안)
    },
  });
  if (error) { kakaoBusy = false; alert("로그인을 시작하지 못했습니다: " + error.message); }
}

function safeRedirectTo() {
  // 오픈 리다이렉트 방지: 자기 오리진만 허용
  const base = window.location.origin + window.location.pathname;
  return base;
}

// 콜백 정리(PKCE code 교환). tongsax는 exchangeCodeForSession을 명시 호출한다.
async function finishAuthCallback() {
  const params = new URLSearchParams(window.location.search);
  if (params.has("error")) {
    console.error("Kakao/OAuth error:", params.get("error"), params.get("error_description"));
    history.replaceState({}, "", window.location.pathname);
    return null;
  }
  let { data } = await sb.auth.getSession();
  if (!data.session && params.get("code")) {
    const r = await sb.auth.exchangeCodeForSession(params.get("code"));
    if (r.error) console.error(r.error);
    data = r.data ?? data;
  }
  if (params.has("code") || window.location.hash) {
    history.replaceState({}, "", window.location.pathname);
  }
  return data.session ?? null;
}

// 로그인 후 프로필(닉네임·아바타)은 user.user_metadata 또는 identities[0].identity_data에서
sb.auth.onAuthStateChange(async (_event, session) => {
  if (!session?.user) return;
  const meta = session.user.user_metadata || {};
  await sb.from("profiles").upsert({
    id: session.user.id,
    display_name: meta.name || meta.nickname || meta.full_name || "학습자",
    avatar_url: meta.avatar_url || meta.picture || null,
  }); // RLS: profiles_insert_own / update_own 필요
});
```

> **주의**: `user_metadata`에서 꺼내는 닉네임·아바타는 **표시용**이다. 유료 여부·관리자 여부를 여기서 읽지 않는다 [S14][S15].

### 3.3 자주 터지는 오류 표 (원인 → 조치)

| 증상/코드 | 원인 | 조치 |
|---|---|---|
| `KOE006` | 리다이렉트 URI 불일치(끝 슬래시·http/https·도메인·경로) | 카카오 콘솔 값과 Supabase 콜백 URL을 **문자 단위** 비교 [S16] |
| `KOE004` | 카카오 로그인이 꺼져 있음 | [카카오 로그인] 사용 설정 ON |
| `KOE205` | 설정하지 않은 동의항목 요청 — 보통 `account_email`을 `scope`에 넣었는데 비즈앱·동의항목이 아님 | `scope`에서 `account_email` 빼거나, 개인 개발자 비즈 앱 전환 후 이메일 동의항목 설정 [S18][S19] |
| `KOE101/102` | REST API 키·Client Secret 불일치/미활성 | Supabase Client ID·Secret 재확인, 시크릿 "사용함" 확인 |
| Supabase: 이메일 없음 오류(`email is required` 류) | Kakao provider인데 "Allow users without an email"이 꺼짐 | 해당 토글 ON [S13] |
| 로그인 후 **Site URL로 이동**(지정한 페이지가 아님) | Redirect URLs 허용목록에 없음 | Supabase URL Configuration에 `https://도메인/**` 추가 [S13] |
| `code` 교환 실패(PKCE verifier 없음) | 인앱 브라우저(인스타/카톡/메신저)에서 저장소가 지워짐·파티션됨, 또는 리다이렉트 후 다른 브라우저로 열림 | 인앱 브라우저 감지 → 외부 Safari로 열기 안내, `redirectTo`는 항상 같은 오리진 |
| 로그인 버튼 눌러도 아무 반응 없음 | `kakaoBusy`가 true로 고정(이전 실패 후 해제 안 함) | 실패 경로에서 항상 `kakaoBusy = false` |
| 로그아웃 후 다른 기기에서 옛 세션 | `signOut()` 범위 | 기본 `signOut()`(로컬) + 필요 시 전역 로그아웃은 서버에서 `signOut({ scope: "global" })` |

### 3.4 인앱 브라우저(카카오톡·인스타·X·페이스북)에서의 주의점

- **인스타그램 인앱 웹뷰(안드로이드)**는 다른 앱으로의 스킴 이동을 막아 카카오톡 앱 로그인이 안 되고 **카카오계정 ID/PW 입력 화면**으로 간다. 저장된 카카오 세션에 따라 자동 로그인이 될 수도, 매번 ID/PW를 물을 수도 있으며, 이는 인스타그램 웹뷰 정책이라 카카오가 제어하지 못한다 [S21].
- **iOS 인스타그램**은 유니버설 링크로 카톡 로그인이 가능하다는 카카오 답변(2025-08)이 있으나 보장되지 않는다 [S21].
- 카카오톡 인앱 브라우저에서 REST API 방식 OAuth는 카톡 앱으로 로그인하지 못하고 웹 계정 ID/PW 화면이 뜰 수 있다 — 단, 카카오톡 앱에서 링크를 열면 보통 카카오계정 세션이 있어 비교적 매끄럽다. **JS SDK `Kakao.Auth.authorize()`와 REST API 리다이렉트를 섞지 말 것** [S21].
- **대응(권장)**: UA에 `KAKAOTALK`, `Instagram`, `FBAN`, `FBAV`, `Line/`, `NAVER`가 있으면 상단 배너 "**Safari에서 열기**"(또는 "**크롬에서 열기**") + "링크 복사" 버튼을 띄운다. iOS Safari로 연 링크는 `window.location.href`로 공유할 수 없다면 링크 복사 → Safari 붙여넣기 안내. 마이크로소프트/구글 같은 OAuth 정책과 무관하게 **PKCE verifier(localStorage)가 유지되는 외부 브라우저**가 가장 안정적이다.
- **홈 화면 웹앱(PWA) 모드**: iOS는 버전에 따라 홈 화면 웹앱과 Safari의 저장소가 분리된다. → **홈 화면 앱에서 카카오 로그인 → 콜백 → 세션 유지**를 실제 iPhone에서 반드시 따로 테스트한다(이 부분은 버전 의존이라 공식 문서로 확정하지 못함 — §10 미확인).
- 로그인 실패 화면에는 `error`, `error_description`, `code`를 짧게 보여 주고 **스크린샷으로 남기게** 하면 폰에서 디버깅이 쉬워진다.

### 3.5 계정 생명주기

- **로그아웃**: `sb.auth.signOut()` (로컬). 폰 분실 대비 "모든 기기에서 로그아웃"은 `signOut({ scope: "global" })`.
- **회원 탈퇴**: 클라이언트에서 `auth.users` 삭제 불가 → Edge Function에서 Admin API(`service_role`)로 삭제 + `profiles`·`card_state`·`attempts`는 `on delete cascade`. **단, 유료 결제 기록(`orders`)은 삭제하지 말고 user_id만 익명화**해 보관한다(전자상거래법상 대금결제 기록 보존 의무, 5년 — 세부는 세무·법률 확인 필요, §10 미확인). 카카오 연결 해제까지 원하면 Kakao Admin 키로 unlink API를 호출한다(초기엔 생략 가능: 사용자가 카카오 설정에서 직접 해제).
- **동일인 중복 계정**: 카카오만 쓰면 provider id 기준이라 중복이 없다. 나중에 구글·애플 로그인을 추가할 때 이메일이 없으면 자동 연결(같은 이메일)이 안 되므로, 계정 연결 UI 또는 "카카오 하나만" 유지가 단순하다.

### 3.6 로그인 검증 체크리스트 (실기기)

- [ ] iPhone Safari에서 로그인 → 콜백 → `profiles`에 행 생성 → 새로고침 후 세션 유지
- [ ] 카카오톡 인앱 브라우저에서 로그인(또는 "Safari에서 열기" 배너 노출)
- [ ] 인스타그램 인앱 브라우저에서 "Safari에서 열기" 배너 노출
- [ ] 홈 화면에 추가(PWA) → 앱 아이콘으로 열기 → 로그인 → 앱 재실행 후 세션 유지
- [ ] 로그아웃 후 `premium_cards`/개인 테이블 접근 0건
- [ ] 두 기기에서 같은 계정 로그인 → `card_state` 동기화
- [ ] `accounts.kakao.com`에서 연결 해제 후 재로그인 동작

---

## 4. 부분 유료화 — 상품 설계 · 유출 방지 · 법규 · PG

### 4.1 상품 설계 (제안 — 가격은 작성자 판단, 시장 검증 안 됨)

**원칙**: 통합사회 수험생(고3·N수·복무 중 수험생)은 "월정기 자동결제"에 저항이 크고, **"수능일까지 한 번에"**를 선호한다. → **시즌패스(일시불) 중심 + 월 구독은 선택**.

| 플랜 | 가격(제안) | 기간 | 내용 |
|---|---|---|---|
| 무료 | 0원 | — | 핵심 카드 약 70~120장, OX 판정, 오답 1기기 저장, 일일 5카드 |
| **2028 시즌패스** | **19,900원** (1차 실험) | 결제일~**2027-11-18 23:59 KST**(수능 당일) | 전 카드, 간격반복, 헷갈리는 선지 1:1 비교, 모의고사, 약점 히트맵, 기기 간 동기화, PDF 출력 |
| 월 구독(선택) | 4,900원/월 | 자동 갱신 | 시즌패스와 같은 기능 |
| 후원/광고 | **Phase 1·2 모두 안 함(초기)** | — | 광고는 신뢰를 깎고, 후원은 군 복무 중 영리 이슈와 겹침 |

- 가격 근거는 작성자 판단이다: 학생 용돈·복무 병사 월급에서 한 번에 낼 수 있는 1~3만 원대, 메가패스(수십만 원) 대비 "사회 단일 과목 보조" 포지션.
- **디지털 콘텐츠 청약철회 제한**을 유효하게 만들려면 "시험 사용 상품" 제공이 필요하다 [S32]. **무료 플랜(미리보기·일부 이용 허용)이 그 요건을 그대로 충족**한다 — 무료 카드 수가 너무 적으면 안 되고, 유료 카드의 일부를 미리보기로 보여 주는 것도 좋다.
- 영수증·결제 기록은 PG 콘솔에 남는다. 카톡 알림·영수증을 따로 보낼 필요가 없으면 이메일 수집을 피할 수 있다.

### 4.2 유출 방지 설계 — "tongsax처럼 하면 유료 카드가 100% 열린다"

**공격 시나리오(앞서 tongsax를 분석한 방식 그대로)**:
1. 브라우저에서 `posts.js` URL을 연다 → 150KB 전체 텍스트(유료 카드 포함)가 그대로 보인다.
2. `config.js`의 publishable key로 Supabase REST를 호출한다 → RLS가 없으면 `premium_cards`를 통째로 `select=*` 당한다.
3. 클라이언트 코드의 `if (user.user_metadata.is_paid)`를 읽고, 콘솔에서 `supabase.auth.updateUser({ data: { is_paid: true } })`를 실행한다 → 잠금 해제.

**방어 설계(확인된 Supabase 기능으로)**

| 자산 | 어디에 | 보호 |
|---|---|---|
| 무료 카드(약 70~120장) | 정적 `posts_free.js` (CDN 캐시) | 공개해도 됨. 첫 로딩·SEO·오프라인 |
| 유료 카드 원문 | `public.premium_cards` | RLS `for select` = `is_free OR public.has_active_entitlement()` |
| 유료 여부 | `public.entitlements` (user_id, product_id, status, expires_at) | SELECT만 본인, **쓰기 정책 없음** → service_role(Edge Function)만 기록 |
| 결제 | `public.orders` | SELECT만 본인, INSERT/UPDATE는 Edge Function |
| 가격 | `public.products` | 읽기 공개, 쓰기 관리자 |
| (선택) 유료 PDF | Supabase Storage **private 버킷** | 공개 버킷 금지, Edge Function이 권한 확인 후 `createSignedUrl`(짧은 만료) |

- **"숨김"이 아니라 "서버가 안 준다"**가 원칙. UI에서 잠그는 것은 UX일 뿐, 보안은 RLS다.
- 페이지네이션(예: 단원별 20장)으로 한 번에 전체를 못 받게 하고, 응답에 사용자 id 해시를 섞는다.
- 완전한 복제 방지는 불가능하다(결제자는 화면을 볼 수 있으므로). 목표는 "**결제 없이 개발자도구로 전체 덤프**"를 막는 것.

### 4.3 사업자등록 · 신고 · 세금 (Phase 2 체크리스트)

| 항목 | 내용 | 출처 |
|---|---|---|
| 사업자등록 | 계속·반복적으로 수익을 얻으면 **규모와 무관하게 등록 의무**. 법정 기한은 개업일로부터 20일 내(부가가치세법 제8조), 홈택스 온라인 가능 | [S63][S65] |
| 과세유형 | **간이과세자**: 직전 연도 공급대가 **1억 400만 원 미만** 개인사업자(2024-01-01 이후 과세기간). 신규 사업자는 연 매출 환산으로 판단 | [S35][S36] |
| 간이과세 부가세 | `공급대가 × 업종별 부가가치율 × 10%`. 정보통신업·그 밖의 서비스업 30% → 매출의 약 3%. 매입공제 0.5%, 환급 없음. 연 1회 신고(다음 해 1월 25일까지) | [S36] |
| 부가세 납부면제 | 해당 과세기간 공급대가 **4,800만 원 미만**이면 납부면제(단, 신고는 해야 함) | [S35][S36] |
| 세금계산서 | 직전 연도 공급대가 4,800만 원 이상이면 발급 의무. 미만·신규는 영수증 | [S35] |
| 통신판매업 신고 | 원칙 의무. **면제**: ① 직전년도 거래횟수 50회 미만 또는 ② **간이과세자** | [S30] |
| PG 심사와 신고번호 | 토스페이먼츠 안내: **간이과세자·비영리·공공기관은 통신판매업 신고번호가 없어도 된다**(단 국민카드 심사는 제외될 수 있음) | [S23] |
| 사이트 하단 표시 | 상호·대표자·주소·연락처·이메일·사업자등록번호·통신판매업 신고번호(해당 시) — 카드사 심사에서 사업자등록증과 일치해야 함 | [S23] |
| 종합소득세 | 수익이 있으면 사업소득으로 **다음 해 5월 종합소득세 신고**(간이과세도 해당). 부가세 신고와 별개 | [S42] |
| 현금영수증 | 카드·간편결제는 PG가 매출전표·현금영수증 처리. 계좌이체·가상계좌는 PG 설정 확인 | [S26] |

- 업종 분류(정보통신업 vs 교육서비스업)와 부가세율은 세무서·세무사 확인이 필요하다.
- **군 복무 중에는 사업자등록·결제·광고·후원 전부 하지 않는다** [S37]. Phase 1의 서버비는 개인 자비로만 낸다.

### 4.4 PG · 결제 수수료 비교 (2026-12-25 확인)

| | 토스페이먼츠(직계약) | **PortOne V2 + PG(추천)** | 카카오페이(독립몰 직계약) |
|---|---|---|---|
| 플랫폼 이용료 | 없음 | **월 순거래 5,000만 원 미만 무료**(Growth1 10만 원/월~) [S24] | 없음 |
| 카드 수수료 | 신용·체크 **3.4%(일반, VAT 별도)** [S22] | 계약 PG의 요율(2차 자료: 토스 경유 일반 **3.20%**, VAT 별도 [S64]) | 최대 3.2%(영세 0.9%·중소1 1.45%…, VAT 별도) [S29] |
| 간편결제 | 간편결제 3.4%+일부 추가 [S22] | PG에 따라 카카오페이·네이버페이·토스페이 | 카드·카카오페이머니 |
| 가입비 | 22만 원(최초 1회), 연관리비 11만 원 [S22] | **추천패키지로 PG 가입비 0원**(22만 원 지원, 연회비도 무료) [S25] | 22만 원(2026-12 기준 **무료 이벤트 중** — 종료 가능) [S29] |
| 심사·오픈 | 자체 심사 1~2일 + 카드사 심사 **최대 10~14영업일** [S23][S62] | PortOne 계약 안내 2~3영업일 + 선택 PG·카드사 심사 [S61] | 평균 2~4주 [S29] |
| 정산 | 평균 5일 이내 [S22] | PG 정산 주기 따름 | 일·주·월 정산(심사 후 확정) |
| 정기결제(빌링) | 별도 계약·리스크 심사 | PG별 빌링 API(V2) 지원 | 온라인 정기결제 별도 |
| 개발 | 자체 SDK | **V2 SDK + 서버 조회 + 웹훅** [S27][S28] | 별도 API |
| 조건 | 사업자등록증, 하단 사업자 정보, 상품 최소 1개, 환불 정책 | 좌동 + PG 계약 | 사업자등록증, 상품 3개 이상, 약관(취소·환불) |

**권고: PortOne V2 (토스페이먼츠 채널)로 시작.**
- 이유: ① 월 5천만 원 미만이면 PortOne 이용료 0원이고 추천패키지로 가입비도 0원이라 초기 고정비가 가장 적다 [S24][S25]. ② 결제창·서버 조회·웹훅·빌링이 V2로 정리되어 있고, 나중에 PG를 바꿔도 코드가 유지된다 [S26]. ③ 토스 직계약은 가입비 33만 원(첫 해)이 들고 심사 기간도 길다 [S22][S23].
- 카카오페이는 고객 비중이 크면 **추가 채널**로 붙이면 된다(상품 3개 이상, 사업자 정보·약관 필요 [S29]).
- **정기결제(월 4,900원)는 나중에**: 빌링은 별도 계약·리스크 심사가 필요하므로, 처음에는 **시즌패스 단건결제**만 연다.
- **부가세**: 결제창에 "부가세 포함 19,900원"으로 표시(최종가 표시).

**PortOne V2 결제 흐름(확인)**
1. (서버) `create-order` Edge Function: 로그인 사용자 확인 → `products`에서 금액 조회 → `orders`에 `pending` + `payment_id`(예: `tongsa_<uuid>`) 저장 → `{ paymentId, amount, orderName }` 반환.
2. (브라우저) `PortOne.requestPayment({ storeId, channelKey, paymentId, orderName, totalAmount: amount, currency: "CURRENCY_KRW", payMethod: "CARD" })` [S27].
3. (서버) `verify-payment` Edge Function: `paymentId`를 받아 **`GET https://api.portone.io/payments/{paymentId}`**(헤더 `Authorization: PortOne <V2 API SECRET>`), `status === "PAID"`, `amount.total === order.amount`, `currency` 일치 확인 → `orders.status='paid'`, `entitlements` upsert [S27].
4. (서버) `portone-webhook` Edge Function: `Transaction.Paid` / `Transaction.Cancelled` 등 수신 → **Standard Webhooks 서명 검증**(`webhook-id`·`webhook-timestamp`·`webhook-signature`, `v1,` + base64 HMAC-SHA256, 시각 오차 5분) → 결제를 다시 조회해 반영. PortOne 웹훅 IP `52.78.5.241` [S28].
5. 환불·취소: `Transaction.Cancelled`(전액·부분)에서 `entitlements` 회수/기간 조정. 부분 취소는 정책을 먼저 정한다(예: 전액 취소만 권한 회수).

### 4.5 "사업자등록 전" 대안과 해외 MoR 검토

| 대안 | 수수료 | 장점 | 치명적 한계 |
|---|---|---|---|
| 리틀리 | 판매수수료 5%→1%(누적별) + **PG 2.9% 별도** + VAT [S41] | **사업자등록 없이** 판매 페이지·정기 멤버십, 매주 자동 정산 [S41][S42] | 결제가 리틀리 페이지에서 일어남 → **앱 안의 계정 잠금(entitlement)과 자동 연결이 안 됨**. 수동 지급·외부 이동 필요 |
| 래피드 | 1.6% + PG 2.9% = **4.5%**, Pro 월 3만 원(멤버십·웹훅·외부연동) [S43] | 링크 하나로 판매, 알림톡·설문, 노션 연동 | 초기 월 판매한도 10만 원(판매자 정보 등록 시 100만 원), 멤버십은 Pro [S43] |
| 텀블벅 | 플랫폼 5~15% + 결제대행 3% (성공 시만) [S44] | 초기 사용자·검증 | **이미 판매·유통하던 콘텐츠를 주된 선물로 불가** → 지속 구독용 아님 [S44] |
| Lemon Squeezy (MoR) | 5% + $0.50 (+미국 밖 결제 1.5%, PayPal 1.5%, 구독 0.5%) | 세금·VAT 대행 | **2026-11-16 신규 스토어 가입 종료**, 기존 스토어 2027-03-31 결제 종료 [S38] |
| Polar (MoR) | Starter 5% + $0.50 (+미국 외 카드 1.5% → 6.5% + $0.50) | 개인 판매 가능, 한국 정산 국가 포함 [S38] | **원화 정산 명시 없음**(USD·Stripe Express), 한국 계좌 지급 경로는 지원 창구 확인 필요 [S38] |
| Paddle (MoR) | 5% + $0.50 | 한국 판매자 가능(개인 포함), 국내 카드·카카오페이·네이버페이 결제 수단 지원 [S39][S40] | 정산 통화에 **KRW 없음**(월 $100 이상, SWIFT $15 등), 도메인·약관·환불정책 심사 엄격, 월 1회 정산 [S38][S40] |
| Creem (MoR) | 3.9% + $0.40 | 개인 판매 가능 | 원화 정산 아님, 지급 수수료($7 또는 1%) [S38] |

**결론**: 고객이 한국 고등학생·복무 중 수험생인데 해외 MoR을 쓰면 ① 해외결제 카드 필요 ② 원화 정산 아님 ③ 국내 소비자 보호·현금영수증·부가세 문제가 남는다. **국내 고객 중심이면 Phase 2에서 사업자등록 → PortOne V2**. 사업자등록 전에 뭔가를 꼭 팔아야 한다면 "래피드·리틀리에서 **수동 코드(1회용 코드)** 판매 → 앱에서 코드 입력 → Edge Function이 entitlements 부여"가 최소 마찰의 조합이지만, **결국 사업자등록·소득세 신고 의무는 남는다**(판매자 유형과 무관하게 수익이 있으면 종합소득세 신고 [S42]). 그리고 복무 중에는 어느 쪽도 하지 않는다 [S37].

### 4.6 법규 체크 — 유료화 때 반드시

**전자상거래법(2026-07-21 시행)**
- **청약철회 제한(제17조 제2항 제5호)**: 용역 또는 디지털콘텐츠의 **제공이 개시된 경우** 소비자는 철회할 수 없다. 단, **제6항 조치(불가 표시 + 시험 사용 상품 제공)**를 하지 않으면 제한하지 못한다 [S31].
- **시험 사용 제공 방법(시행령 제21조의2)**: ① 일부 이용 허용(미리보기), ② 한시적 이용 허용, ③ 체험용(기능 제한) 콘텐츠, ④ ①②③이 곤란하면 콘텐츠 정보 제공 — **하나 이상** [S32]. → 우리 앱은 **무료 플랜 + 유료 카드 1~2장 미리보기**로 충족.
- **계약 전 고지(제13조 제2항)**: 상호·대표자·주소·전화, 재화/용역 내용, 가격·지급방법·지급시기, 공급방법·공급시기, **청약철회 기한·행사방법·효과(서식 포함)**, 교환·반품·보증·환불 조건·절차, 약관 등 [S31].
- **환급(제18조)**: 청약철회를 받은 날부터 **3영업일 이내** 환급 [S31].
- **신원·거래조건 표시(제13조 제1항)**: 상호·대표자·주소·전화·이메일·통신판매업 신고번호(해당 시) [S31].
- 실무 문구 예(결제 버튼 아래): *"이 상품은 즉시 제공되는 디지털 콘텐츠로, 무료 체험(무료 카드 및 미리보기)을 제공하고 있습니다. 결제 시 **콘텐츠 이용을 시작하는 즉시 청약철회가 제한**된다는 점에 동의한 것으로 간주합니다. 이용 시작 전에는 결제일로부터 7일 내 전액 환불됩니다."* — 단, **체크박스로 별도 확인**을 받고, 무료 사용자도 유료 카드 미리보기를 볼 수 있어야 한다.
- **14세 미만**: 개인정보보호법상 법정대리인 동의가 필요하므로, 이용약관에 "**만 14세 이상만 가입 가능**"을 명시하고 연령 확인 절차를 둔다(카카오는 연령대 제공에 별도 권한이 필요하므로, 초기엔 자기신고+약관으로 처리하고 위험을 인지).

**개인정보보호법(2025-10-02 시행) + 시행령(2026-11-10 시행)**
- 처리방침 필수 항목(제30조): 처리 목적, **처리·보유 기간**, 제3자 제공(해당 시), **파기 절차·방법**, 처리 위탁(해당 시), 정보주체·법정대리인 권리·행사방법, **개인정보 보호책임자**, **자동 수집 장치(쿠키 등) 및 거부 방법**(해당 시), 시행령이 정한 사항 [S33][S34].
- 시행령 제31조 추가: ① 처리하는 개인정보 항목 ② **국외 이전의 근거와 이전 국가·시기·방법·이전받는 자·이용목적·보유기간·거부 방법** ③ 안전성 확보 조치 ④ 국외에서 직접 수집·처리하는 경우 국가명 [S34].
- **국외 이전**: Supabase·Cloudflare(미국)로 로그인 정보·학습 기록이 저장된다. "계약 체결·이행을 위한 처리위탁·보관 + 처리방침 공개"로 국외 이전 근거를 갖출 수 있다(제28조의8 제1항 제3호 가목) — 처리방침에 **이전받는 자(Supabase Inc., Cloudflare, Inc.)·국가(미국)·항목·목적·보유기간**을 적는다 [S33].
- **최소 수집**: 카카오 닉네임·프로필 사진·회원번호(식별자). **이메일 안 받음**. **카드번호는 우리 서버에 저장하지 않음**(PG 결제창). 파기: 탈퇴 시 계정 데이터 삭제, 결제 기록은 법정 보존 후 분리 보관.
- **안전성 확보 조치**: 전송 구간 HTTPS, 비밀 키 서버 보관, 접근 권한 최소화, RLS [S34].
- 처리방침은 **홈페이지에 지속 게재** [S34]. `legal.js`처럼 앱 내 화면 + 별도 URL(`/privacy`) 둘 다 두면 좋다.

**이용약관(유료)에 꼭 넣을 조항**: 서비스 정의·무료/유료 범위, 가격·결제·이용 기간, **자동 갱신·해지(월 구독 도입 시)**, 청약철회·환불, 디지털 콘텐츠 이용 제한(계정 공유·재배포 금지, 워터마크·로그), 계정 정지·이용 제한, 콘텐츠 저작권(기출·개념 요약은 원 저작권자 권리 침해가 없게 — 아래 주의), 분쟁 해결·관할, 약관 변경 고지.
> **저작권 주의(작성자 판단)**: 평가원 기출 문항을 그대로 복제해 유료로 파는 것은 위험하다. 기출 문항은 "표현을 새로 쓴 재진술 + 출처 표기 + 해설"로 하고, 강사 개념 정리(박봄 등)를 그대로 쓰지 말고 **본인이 쓴 요약**으로 재작성해야 한다. 유료 상품의 가치를 "원문 제공"이 아니라 "**복습 알고리즘·분석·해설**"에 두면 이 문제를 피한다.

### 4.7 개인정보처리방침 항목 체크리스트 (초안용)

- [ ] 처리자(개인정보 보호책임자: 운영자 이름·연락처)
- [ ] 처리 목적: 카카오 로그인(회원 식별), 학습 진도 동기화, 유료 권한 관리, 서비스 개선
- [ ] 처리 항목: 카카오 회원번호(식별자), 닉네임, 프로필 사진, 학습 기록(풀이·정오답·시간), 결제 기록(주문번호·승인번호 — **카드번호 없음**)
- [ ] 보유 기간: 회원 탈퇴 시 즉시 파기 / 결제·계약 기록은 관계 법령상 기간 보관(별도)
- [ ] 제3자 제공: 없음(법령상 요구 제외). 결제는 PG(포트원·PG사)에 위탁
- [ ] 처리 위탁·국외 이전: Supabase Inc.(미국, 인증·DB), Cloudflare, Inc.(미국, 정적 호스팅), PortOne(국내, 결제), 카카오(국내, 로그인)
- [ ] 파기 절차·방법: 계정 삭제 시 즉시 삭제(백업은 30일 이내)
- [ ] 정보주체 권리: 열람·정정·삭제·처리정지, 앱 내 회원 탈퇴
- [ ] 쿠키/자동 수집: 로그인 세션(localStorage), **쿠키 없는 분석(Cloudflare Web Analytics)** 사용 시 수집 항목 명시
- [ ] 안전성 확보 조치: HTTPS, RLS, 접근 권한 최소화
- [ ] 변경 고지, 시행일
---

## 5. tongsax 초월 퀄리티 설계

목표는 "기능이 더 많다"가 아니라 **"tongsax에 없는 학습 루프·오프라인·계정 보안·유료 구조"를 갖추는 것**이다. 아래는 구현 순서대로 적은 사양서다. AI에게 그대로 던져도 되는 형태로 썼다.

### 5.1 화면 구조 (모바일 우선, 탭 4개)

```
[오늘]   — 오늘의 복습 N카드(간격반복 due 큐) · 새 카드 5장 · 스트릭 · 오늘의 목표(10카드)
[탐험]   — 단원별 피드(X/인스타 뷰 전환) · 스토리 바 · 검색 · 필터(영역/출처/오답만)
[퀴즈]   — OX/객관식 랜덤 · 헷갈리는 선지 1:1 비교 · 모의고사(10문항 타이머)
[나]     — 약점 히트맵 · 오답 노트 · 북마크 · 내 글 · 로그인/프로필 · 유료 패스(Phase 2)
```

- 기존 「통사 탐라」의 **탐라 3회독 컨셉·릴스·멘션 댓글 퀴즈**는 `[탐험]`과 `[퀴즈]`에 살리되, 첫 화면은 **"오늘 무엇을 복습할지"**를 1초에 보여 준다. (tongsax는 첫 화면이 타임라인이라 "오늘 뭘 해야 하지?"가 없다.)
- 하단 탭은 iOS 홈 인디케이터를 피해 `padding-bottom: env(safe-area-inset-bottom)`.
- 상단에 작은 "설치 안내" 배너: iOS Safari면 "공유 → 홈 화면에 추가" 3단계 그림(iOS 26은 '웹 앱으로 열기' 스위치 ON 안내) [S57].

### 5.2 디자인 시스템 (토큰)

| 토큰 | 권장 |
|---|---|
| 색 | 배경 `#0b0f14`/`#ffffff`(다크·라이트), 텍스트 대비 **4.5:1 이상**, 강조 1색 + 오답 빨강 + 정답 초록(색맹 대비 아이콘 병행) |
| 글꼴 | Pretendard(CDN 또는 서브셋 셀프 호스트), 본문 16px 이상, `word-break: keep-all` |
| 터치 | 최소 **44×44px**, 하단 탭 56px |
| 모션 | `prefers-reduced-motion` 존중, 카드 뒤집기 200ms |
| 뷰포트 | `100dvh`, `viewport-fit=cover`, `theme-color` |
| 상태 | 로딩 스켈레톤, 빈 상태 문구, 오프라인 배지("오프라인 · 저장됨 N개") |
| 컴포넌트 | `Card`(개념/선지), `Option`, `Feedback`(aria-live), `DueBadge`, `Heatmap`, `PaywallSheet` |

### 5.3 학습 과학 기능 — tongsax와의 결정적 차이

**① 간격반복(Spaced Repetition)**
- 카드별 상태: `box(0~6)`, `ease(1.3~3.0)`, `interval_days`, `due_at`, `reps`, `lapses`.
- 평가 버튼 4개: **다시(Again) / 어려움(Hard) / 알맞음(Good) / 쉬움(Easy)**. 응답 시간 3초 미만 + 정답 → Too easy 제안.
- 알고리즘: **SM-2 변형**(아래 §8.3 코드)으로 시작. 카드가 수백~수천 장으로 늘면 오픈소스 **FSRS**로 교체(같은 `due_at` 인터페이스라 교체 용이).
- 구현 위치: 클라이언트에서 다음 `due_at` 계산 → `card_state` upsert. 서버는 저장만. 오프라인이면 `attempts`를 로컬 큐에 쌓았다가 온라인 시 flush.
- 복습 큐 화면: "오늘 12장 · 예상 6분" 표시, 다 끝나면 "내일 예약 N장".

**② 오답 → 재출제 큐 (라이트너 박스)**
- 틀린 카드는 즉시 `due_at = now + 10분`, 이후 맞히면 1일 → 3일 → 7일 → 16일 → 35일.
- 오답 노트 탭: 최근 틀린 순, "이 카드 3번 틀림" 배지, "같은 단원 5장 다시 풀기" 버튼.

**③ 헷갈리는 선지 1:1 비교 카드**
- "공간적 관점 vs 사회적 관점", "절대적 빈곤 vs 상대적 빈곤" 같은 **쌍(pair)** 카드: 좌우에 A/B, 공통점·차이표, 두 선지를 섞은 OX 3문항.
- 데이터 스키마: `{ type:"compare", left:{term, def, trap}, right:{...}, diff:[...] }`.

**④ 취약점 히트맵**
- 집계: 단원(10개)·영역(시간/공간/사회/윤리 등)·개념 태그별 `정답률`, 최근 14일 추세, 평균 풀이 시간.
- 화면: 10칸 히트맵(색 + % 숫자), "약점 TOP 3" 자동 추천(정답률 낮고 시도 수 충분한 단원), "이 단원 10문항 집중 복습" 버튼.
- 간단 구현: `attempts`에서 SQL 뷰/함수로 집계(§8.1 `v_unit_stats`).

**⑤ 모의고사 모드**
- 10문항(단원 혼합), 타이머 10분, 제출 후 문항별 정오답·해설·출처 태그, 점수 카드(공유용 PNG).
- "시험 모드"는 간격반복 상태를 바꾸지 않고 `attempts.mode='exam'`으로만 기록(오답은 별도로 오답 큐에 넣을지 선택).

**⑥ 출처 태그**
- `[2028 예시]`, `[평가원 기출 2025-6 고1 1번]`, `[박봄 개념]`, `[고빈출 선지]`. 필터 가능. (tongsax의 `examSources`와 같은 발상이지만 **이 프로토타입의 데이터에는 개념·기출·예시가 섞여 있어 가치가 더 크다**.)

**⑦ 스트릭과 "복무 중 시간표"**
- 일일 목표 카드 수(기본 10), 연속 달성 일수, 일과 후 저녁 시간대에 맞춘 "오늘의 20분 루틴"(복습 5 + 신규 5 + OX 10).

**⑧ 인출 우선 UX**
- 카드 앞면은 **질문만**. 사용자가 답을 떠올린 뒤 "답 보기"(스페이스/탭) → 자기 채점. 신규 카드는 "보기 → 3초 뒤 다시 가리기" 옵션.
- "내 말로 설명" 입력란(선택) → 저장만 하고 AI 채점은 Phase 2 이후.

### 5.4 PWA — 오프라인·홈 화면·알림

- **manifest**: `name`, `short_name`, `id`, `start_url`, `scope`, `display: "standalone"`, `background_color`, `theme_color`, `icons` 192/512 + `maskable`, `lang: "ko"`. iOS 16.4+는 `id`로 포커스 설정 동기화 [S55].
- **Service Worker**:
  - 앱 셸(HTML/CSS/JS/폰트/무료 카드 JSON) = **cache-first** + 버전 관리.
  - `/auth/v1`, `/rest/v1`, `supabase.co` 요청은 **캐시 금지**(pass-through). 로그인 콜백 URL은 SW가 가로채지 않는다.
  - `attempts` 오프라인 큐: IndexedDB에 쌓고 `online` 이벤트에서 순서대로 POST.
  - 새 버전 배너: "업데이트 준비됨 · 새로고침".
- **iOS 설치**: "공유 → 홈 화면에 추가 → 추가". iOS 26부터 '웹 앱으로 열기' 스위치가 기본 ON이지만 끄면 알림 권한도 못 받는다 [S57].
- **웹 푸시(선택)**: iOS/iPadOS **16.4+ 홈 화면 앱만** 가능, 사용자 제스처(버튼) 후 권한 요청, VAPID 키, Service Worker push 핸들러, 일정 알림 "오늘 복습 N장" [S55][S56]. Free 플랜 Supabase Edge Function으로 발송 가능(무료 50만 회/월 [S12]). **Phase 1 후반에 검토** — 홈 화면 설치율이 낮으면 효과가 없다.
- 오프라인에서도 무료 카드·오늘의 복습은 동작(오프라인 우선). 유료 카드는 `premium_cards` 캐시를 사용자별로 로컬에 저장하되 만료(entitlement `expires_at`)를 함께 저장하고 만료 시 잠금.

### 5.5 성능·접근성·SEO 목표치 (측정 가능 KPI)

| 지표 | 목표 | 방법 |
|---|---|---|
| 첫 화면 LCP(4G, iPhone) | < 2.5초 | 무료 카드는 `posts_free.js` 또는 단원별 JSON 지연 로드, 인라인 critical CSS |
| 초기 JS(gzip) | < 150KB | 프레임워크 없이 바닐라(또는 Preact 3KB), supabase-js CDN(약 30KB gzip) |
| CLS | < 0.1 | 이미지 width/height, 폰트 `font-display: swap` |
| 접근성 | Lighthouse a11y 95+ | 시맨틱, 라벨, `aria-live="polite"`(정오답), 포커스 링, 44px, 대비 4.5:1 |
| 오프라인 | 비행기 모드에서 무료 카드·복습 가능 | SW + IndexedDB |
| 번역/언어 | `<html lang="ko">`, OG 이미지(단원별 정적 PNG) | 공유 시 카드 |

- **단일 HTML 198KB(현재)**는 첫 로딩에 부담이 된다 → `index.html`(셸) + `app.js` + `free/*.js`(단원별) + `styles.css`로 쪼갠다. tarpit: 단일 파일은 안전하지만 캐시 갱신·코드 가독성·AI 편집이 불리하다.

### 5.6 분석·성장 루프 (개인정보 최소화)

- **Cloudflare Web Analytics**(무료, 쿠키 없음) 또는 자체 이벤트 테이블 `events(user_id, name, props jsonb, created_at)`: `login`, `card_view`, `ox_answer`, `review_done`, `paywall_view`, `purchase_start`(Phase 2). 닉네임·이메일은 이벤트에 넣지 않는다.
- 핵심 KPI: D1/D7 리텐션, 사용자당 주간 복습 카드 수, 로그인 전환율(로그인 없이 쓰다가 로그인), 오답 재출제 정답률, (Phase 2) 무료→유료 전환율, 환불률.
- 성장 루프: ① "내 약점 리포트" PNG 공유(카드에 단원·정답률·합격 로드맵) ② 같은 단원 OX 10문항 **친구 대결 코드**(카카오 닉네임만 사용) ③ "3회독 타임라인" 공유 카드 — X·인스타에서 통사 탐라로 들어오는 길.
- **광고는 넣지 않는 것을 권장**(학습 집중·신뢰·개인정보). 수익은 패스 하나로 단순하게.

### 5.7 Paywall UX (Phase 2 대비, Phase 1엔 숨김)

- 코드에는 `PAYMENTS_ENABLED=false` 플래그와 `has_active_entitlement()` 조회를 미리 넣어 두되, UI는 숨긴다(Phase 1에서 결제·가격 문구·후원 없음 → 영리행위 아님 [S37]).
- 유료 카드는 `premium` 필드로 구분. 무료 사용자가 유료 카드를 만나면: 앞면 질문 + 선지 2개까지 보여 주고 → "이 카드는 2028 패스에 포함" 시트.
- 시트 문구에는 ① 가격(부가세 포함) ② 제공 기간(2027-11-18까지) ③ **청약철회 제한 고지 + 무료 미리보기 제공 사실** ④ 환불 정책 링크 ⑤ 이용약관 링크 [S31][S32].
- 결제 완료 후: `entitlements` 새로고침 → 유료 카드 목록 선로딩 → "환영합니다" 카드 → 영수증 안내(PG 알림).

---

## 6. 폰 전용(iPhone) 개발 워크플로우 — Claude vs ChatGPT (2026-12 기준)

### 6.1 2026년의 현실: "폰에서 코딩"의 주인공은 앱이 아니라 **클라우드 세션 + GitHub PR**이다

- **Claude iOS 앱**(2026-11-20 리디자인, iOS 26 필요): 하단 탭이 **Chat · Projects · Code · Artifacts** 4개로 바뀌었다 [S48]. **Code 탭은 폰에서 코드를 실행하는 곳이 아니라 클라우드 세션의 클라이언트**다 — Anthropic 서버의 VM에서 GitHub 저장소를 클론→수정→테스트→브랜치 푸시→PR 생성까지 하고, 폰에서는 지켜보고 지시하고 승인한다. 노트북을 닫아도 계속 돌고, **CI 실패·리뷰 코멘트를 자동으로 고치는 Auto-fix**가 있다 [S45][S46][S48]. **클라우드 세션은 Pro·Max·Ultra·Team부터** 포함 [S45].
- **Claude Artifacts**: 2026-09-16부터 **무료 포함 모든 플랜**에서 사용 가능, HTML/CSS/JS 미니앱을 폰에서 미리보기·편집(공유 설정은 웹/데스크톱) [S48]. UI 초안을 폰에서 바로 돌려 보는 데 가장 편하다.
- **ChatGPT(OpenAI)**: **Codex Cloud**는 OpenAI 관리 컴퓨터에서 코딩 작업을 돌리고 데스크톱·웹·모바일에서 시작·계속할 수 있다. 단 **Free·Go 플랜은 제외**, **Plus($20/월)**부터 [S49][S50]. 모바일 앱에서 클라우드 작업을 시작하고, 데스크톱 Codex 세션은 Remote 탭으로 볼 수 있다 [S51]. **Canvas는 2026-05-28 GPT-5.5 Instant/Thinking에서 제외**되었고, 대체는 글쓰기 블록·ChatGPT Sites(Plus~)·Codex이다 [S52].
- **가격**: Claude Pro **$20/월(연 결제 $17/월, 연 $200)** [S47], ChatGPT Plus **$20/월** [S50]. 둘 다 사용량 한도가 5시간 창 + 주간으로 공유된다(Claude는 채팅·코드가 같은 풀 [S47], ChatGPT는 Plus가 5시간+주간 [S50]).

### 6.2 비교표와 추천

| 항목 | Claude Pro ($20) | ChatGPT Plus ($20) |
|---|---|---|
| 폰에서 클라우드 코딩 | **Code 탭 → 클라우드 세션**(GitHub 클론·테스트·PR·Auto-fix) [S45] | **Codex Cloud**(모바일에서 시작·계속) [S49][S51] |
| UI 초안 미리보기 | **Artifacts(무료 포함)** — HTML/JS 바로 렌더·편집 [S48] | Canvas는 GPT-5.5에서 제외, ChatGPT Sites(Plus~) [S52] |
| GitHub PR | 있음(Changes 카드 → Create PR) [S46] | 있음(Codex Cloud) [S49] |
| 장점 | 단일 HTML/바닐라 JS UI 생성·수정이 자연스럽고, Artifacts로 "보면서 고치기"가 폰에서 가능 | 장시간 작업·코드 리뷰·GitHub `@Codex` 리뷰, Sites로 백엔드 없는 사이트 |
| 약점 | 사용량 한도가 채팅·코드 공유(큰 작업은 5시간 창에 걸릴 수 있음) [S47] | Free/Go는 클라우드 불가, Canvas 부재 |
| 폰 전용 정합성 | ★★★★★ | ★★★★☆ |

**추천: Claude Pro 하나로 시작한다.**
- 이유 1: 이 앱은 **단일 페이지 바닐라 HTML/CSS/JS**가 핵심이고, Artifacts가 폰에서 "만들자마자 보기"를 가능하게 해 UI 반복 속도를 크게 줄인다 [S48].
- 이유 2: Code 탭 클라우드 세션이 **GitHub 저장소 → PR → (머지 시) Cloudflare Pages 자동 배포**로 바로 이어진다 [S45][S46].
- 이유 3: 둘 다 월 $20이라 함께 쓰면 월 $40(약 53,400원) — 초기엔 하나만. **이미 ChatGPT Plus를 쓰고 있다면 갈아탈 필요 없이 Codex Cloud로도 같은 파이프라인이 된다** [S49].
- 어느 쪽이든 **"폰에서는 코드 타이핑을 거의 안 한다"** — 폰에서는 지시·리뷰·머지, 코드 생성·수정·테스트는 클라우드 세션에 맡긴다.

### 6.3 폰만으로 배포하는 정확한 순서 (GitHub → Cloudflare Pages 자동 배포)

**0. 계정(이미 있음)**: GitHub 계정, Cloudflare, Supabase(또는 신규 무료 프로젝트), Kakao Developers.

**1. GitHub 저장소 만들기 (폰 Safari)**
- `github.com` → New repository → 이름 `tongsa-2028` → Private 가능 → "Add a README file" 체크 → Create.
- (Private 저장소도 Cloudflare Pages 무료와 연결된다. GitHub Pages는 무료로는 public 저장소만 [S8]이므로 이전이 맞다.)

**2. Cloudflare Pages 연결 (폰 Safari, 필요 시 '데스크톱 사이트' 모드)**
- Cloudflare 대시보드 → **Workers & Pages → Create → Pages → Connect to Git** → GitHub 권한 승인 → 저장소 선택.
- Build command: **비움**, Build output directory: **`/`** (루트에 `index.html`을 두는 정적 사이트). → Save and Deploy.
- 결과: `https://tongsa-2028.pages.dev`. 커스텀 도메인을 붙이면 `https://앱.도메인`.
- 이후 **main 브랜치에 push(머지)될 때마다 자동 빌드·배포**, 다른 브랜치는 Preview URL (`<hash>.tongsa-2028.pages.dev`) [S1]. Free 한도: 빌드 500회/월, 파일 2만 개, 파일당 25MiB, 정적 요청 무제한 [S1][S2].

**3. Supabase 프로젝트 (폰 Safari)**
- New project → 리전: **Northeast Asia (Tokyo)** 또는 Singapore(한국에서 가까움) → DB 비밀번호 저장.
- SQL Editor에 §8.1 스키마/RLS SQL 붙여넣기 실행.
- Authentication → Providers → Kakao 설정(§3.2), URL Configuration에 `https://tongsa-2028.pages.dev/**`와 커스텀 도메인 추가.
- Project Settings → API Keys에서 **publishable key** 복사 → `config.js`에.

**4. Claude로 만들기 (폰 Claude 앱)**
- Claude → **Code 탭** → GitHub 연결(Claude GitHub App 설치 또는 `/web-setup`) [S45] → 저장소 선택.
- 작업 지시(§6.4 프롬프트) → 클라우드 세션이 브랜치에 push → Changes 카드에서 diff 확인 → **Create PR** [S46].
- 폰 GitHub 앱/웹에서 Files changed 확인 → Merge pull request → Cloudflare Pages가 main을 자동 배포(수 초~1분) → 페이지 새로고침 확인.
- 버그는 **Preview 브랜치**에서: 세션에 "새 브랜치 만들어 고쳐" → Preview URL 확인 → main 머지.
- 긴급 한 줄 수정: GitHub에서 파일 열고 연필 → Commit, 또는 `github.com` → `github.dev`(브라우저 VS Code, 무료) [S53].

**5. Edge Function/시크릿 (Phase 2)**
- 간단한 길: Supabase 대시보드 → Edge Functions → 새 함수 → 코드 붙여넣기 → Deploy. Secrets는 Edge Functions → Secrets에 `PORTONE_API_SECRET`, `PORTONE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`를 넣는다.
- 자동화 길: 저장소에 `supabase/functions/...`를 두고 **GitHub Actions**에서 `supabase/setup-cli` + `supabase functions deploy`(시크릿 `SUPABASE_ACCESS_TOKEN`) — Claude 클라우드 세션이 PR로 올리면 머지 시 자동 배포. (초기엔 대시보드 수동이 더 단순하다.)
- 웹훅 함수는 `verify_jwt=false`로 설정(§2.5) [S28].

**6. GitHub Codespaces는 "비상용"**
- 무료 개인 계정 월 **120 core-hours(2-core 기준 60시간) + 스토리지 15GB** [S54]. 브라우저 VS Code에 터미널이 있어 `npm run dev`·빌드도 되지만 폰 화면에서는 조작이 불편하다 → 클라우드 세션이 막혔을 때만.

**7. 배포 후 폰에서 바로 확인할 것**
- `*.pages.dev` HTTPS, manifest·SW 등록(Chrome DevTools 없이 Safari 개발자 도구는 어려우니 페이지 안에 "PWA 상태" 디버그 칩을 두면 편하다).
- Supabase Auth 리다이렉트 URL에 새 도메인 추가했는지.
- Cloudflare 캐시: `_headers`로 `service-worker.js`는 `Cache-Control: no-cache`.

### 6.4 복붙용 프롬프트 키트

> 모든 프롬프트는 **세션 첫 메시지에 [P0]를 붙이고**, 그다음 [P1]~[P6]을 순서대로 보낸다. Claude Code 클라우드 세션은 저장소를 직접 읽으므로 "파일 전체를 출력" 대신 "저장소에 커밋"을 지시해도 된다.

**[P0] 공통 시스템 프롬프트 (모든 세션에 붙임)**

```
너는 1인 개발자의 시니어 프론트엔드+Supabase 엔지니어다. 대상은 2028 수능 통합사회 학습 PWA(정적 HTML/CSS/바닐라 JS + Supabase)이고, 개발자는 iPhone만 쓴다.

절대 규칙(위반 시 작업 거부하고 이유를 말해라):
1. 유료 콘텐츠 원문을 HTML/JS 정적 번들에 넣지 않는다. 무료 카드만 정적, 유료 카드는 public.premium_cards(RLS)에서만 가져온다.
2. service_role 키·PortOne API Secret을 클라이언트 코드/저장소에 절대 넣지 않는다. Edge Function Secret으로만 쓴다.
3. RLS 없는 public 테이블을 만들지 않는다. 새 테이블마다 enable row level security + revoke + 최소 grant + 정책 + 회귀 테스트 SQL을 함께 낸다.
4. 유료 여부·관리자 여부를 user_metadata나 클라이언트 변수로 판정하지 않는다. public.entitlements 또는 app_metadata만 쓴다.
5. 결제 금액·상태는 서버(Edge Function)에서 PortOne 단건 조회로 대조한 뒤에만 반영한다.
6. 새 코드는 한 번에 한 파일 또는 한 기능만. 전체 파일을 주어 교체할 수 있게(또는 커밋) 하고, 마지막에 "테스트할 것" 체크리스트 5개를 적어라.
7. 접근성: 터치 44px, 대비 4.5:1, 시맨틱 태그, aria-live 피드백. 성능: 초기 JS gzip 150KB 이하, 외부 프레임워크 금지.
8. 확실하지 않은 API·정책은 지어내지 말고 "확인 필요"로 표시하라.
```

**[P1] 1단계 — 앱 셸·디자인 토큰·오늘 탭**

```
[P0 적용]
GitHub 저장소에 정적 사이트 뼈대를 만들어라: index.html, styles.css, app.js, config.js, /data/free/*.js.
- 하단 탭 4개: 오늘 / 탐험 / 퀴즈 / 나. 라우팅은 hash(#today, #explore, #quiz, #me).
- 오늘 탭: "오늘의 복습 N장"(due 큐) 카드 리스트, 스트릭, 일일 목표 10카드 진행 바, "새 카드 5장" 버튼.
- 디자인 토큰: 라이트/다크 CSS 변수, Pretendard, 16px 본문, 44px 터치, safe-area-inset, reduced-motion.
- 데이터는 /data/free/units.js의 무료 카드(개념·OX) 배열을 읽어 렌더. 샘플 카드 5개 포함(실제 콘텐츠는 나중에 추가).
- 로그인 전에는 localStorage로 동작하고, 로그인 후에는 §8.1 스키마(card_state, attempts)와 동기화하는 함수를 미리 분리해 둬(아직 호출 안 해도 됨).
- 마지막에 파일 목록과 변경 요약, 테스트 체크리스트 5개.
```

**[P2] 2단계 — Supabase 스키마·RLS·동기화**

```
[P0 적용]
첨부한 §8.1 SQL을 supabase/migrations/0001_init.sql로 넣고, app.js에 동기화 계층을 작성해라.
- 로그인 사용자: card_state select/upsert, attempts insert(append-only), profiles upsert.
- 로그아웃: localStorage 모드. 로그인 시 로컬 상태를 서버와 병합(같은 카드면 due_at이 늦은 쪽 유지, attempts는 전부 insert).
- 오프라인: IndexedDB 큐에 attempts를 쌓고 online 이벤트에서 순차 POST. 실패 시 재시도 횟수 표시.
- RLS 회귀 테스트 SQL(로그아웃 사용자 0건, 다른 사용자 행 수정 0건)을 tests/rls_test.sql로 추가.
- 함수 has_active_entitlement()는 아직 UI에서 쓰지 않는다(Phase 2 플래그).
```

**[P3] 3단계 — 카카오 로그인 (Supabase Auth)**

```
[P0 적용]
config.js의 supabaseUrl/publishableKey로 supabase-js v2 클라이언트를 초기화하고(flowType:"pkce", detectSessionInUrl:true), signInWithOAuth({provider:"kakao", options:{redirectTo: location.origin+location.pathname, queryParams:{scope:"profile_nickname profile_image"}}})로 로그인 버튼을 구현해라.
- 콜백: URL의 code를 exchangeCodeForSession으로 교환하고 주소창을 정리. error 파라미터가 있으면 화면에 error·error_description을 표시하고 스크린샷 찍기 쉽게 큰 글씨로.
- 인앱 브라우저(KAKAOTALK, Instagram, FBAN, FBAV, Line/) 감지 시 상단 배너 "Safari에서 열기(링크 복사)" 표시. iOS Safari가 아니면 Chrome 안내.
- 로그인 후 profiles upsert(닉네임·아바타는 표시용으로만). 로그아웃 버튼.
- 이메일을 요청하지 않는다. account_email 스코프를 추가하지 말 것(KOE205 방지).
- 실패 경로에서 kakaoBusy를 반드시 false로 되돌려라.
```

**[P4] 4단계 — 간격반복·오답 큐·취약점·모의고사**

```
[P0 적용]
§8.3의 schedule(state, grade)를 SM-2 변형으로 구현하고, 오늘 탭에 복습 큐를 연결해라.
- 평가 4버튼(다시/어려움/알맞음/쉬움) → card_state 갱신 + attempts(mode:'review') insert + 다음 due_at 표시.
- 틀리면 box=0, due_at=+10분, lapses+1. 오답 노트 탭: 최근 틀린 순, "N번 틀림" 배지, 같은 단원 5장 재도전.
- 취약점 히트맵: SQL 뷰 v_unit_stats 대신 클라이언트에서 attempts를 집계(단원별 정답률·시도수), 정답률 낮고 시도 5회 이상인 단원 TOP 3 추천.
- 모의고사: 10문항 랜덤, 10분 타이머, 제출 후 문항별 정오답·해설·출처 태그, 결과 카드. 시험 모드는 card_state를 바꾸지 않는다.
- 헷갈리는 선지 1:1 비교 카드 타입(compare) 렌더러를 추가.
```

**[P5] 5단계 — PWA·오프라인·설치 안내**

```
[P0 적용]
manifest.webmanifest(name, short_name, id, start_url:"/", scope:"/", display:"standalone", theme_color, background_color, icons 192·512·maskable 512, lang:"ko")와 sw.js를 만들어라.
- sw: 앱 셸 cache-first(버전 상수), supabase.co 요청은 캐시 금지, 네비게이션 요청은 캐시된 index.html 폴백, /auth 콜백 경로는 가로채지 않음.
- 새 SW 발견 시 "업데이트 준비됨 · 새로고침" 배너.
- iOS 안내 배너: "공유 → 홈 화면에 추가 → 추가"(iOS 26은 '웹 앱으로 열기' 스위치 ON). 닫으면 7일 다시 안 보임.
- _headers 파일: service-worker.js는 Cache-Control: no-cache. (Cloudflare Pages용)
- 폰에서 검증할 체크리스트 5개.
```

**[P6] 6단계 — (Phase 2) 유료 잠금·PortOne 결제**

```
[P0 적용]
Phase 2용 paywall을 구현하되 PAYMENTS_ENABLED=false 기본값으로 숨겨라.
- 유료 카드: premium_cards를 단원별 20장씩 페이지네이션 조회. RLS가 0건을 반환하면 "2028 패스" 시트.
- 시트: 부가세 포함 가격(products), 이용기간(2027-11-18 23:59 KST), 청약철회 제한 고지(무료 체험·미리보기 제공 사실 포함), 약관·환불 링크, "결제하기".
- 결제: create-order Edge Function 호출 → PortOne.requestPayment({storeId, channelKey, paymentId, orderName, totalAmount, currency:"CURRENCY_KRW", payMethod:"CARD"}) → verify-payment 호출 → 성공 시 entitlements 재조회 후 유료 카드 선로딩.
- Edge Functions 3개(create-order, verify-payment, portone-webhook)는 §8.4 코드를 기준으로 작성. 웹훅 함수는 verify_jwt=false, Standard Webhooks 서명 검증, Transaction.Paid/Cancelled 처리, 멱등성 보장.
- 금액 검증 실패·중복 결제·취소 시 UI 문구와 로그를 남겨라. 클라이언트 응답만으로 권한을 절대 열지 말 것.
```

**[P7] 디버그 프롬프트 템플릿 (오류가 났을 때)**

```
[P0 적용]
증상: (한 줄)
재현: (iPhone Safari / 홈 화면 앱 / 카카오톡 인앱 중 무엇, 누른 순서)
로그: (콘솔/화면에 뜬 error·error_description·code·HTTP 상태)
최근 바꾼 것: (마지막 커밋 요약)
요청: 1) 원인 가설 3개를 가능성 순으로, 각각 증거 2) 가장 작은 수정 diff 3) 회귀 테스트 체크리스트 3개. 추측이면 "추측"이라고 표시.
```

**[P8] 보안 리뷰 요청 (머지 전)**

```
[P0 적용]
이번 PR의 diff를 "공격자 관점"에서 검토해라. 시나리오: ① 로그아웃(publishable key만 가진 공격자)이 premium_cards/entitlements/orders를 읽거나 쓰는 법 ② 로그인 사용자가 updateUser({data})로 권한을 바꾸는 법 ③ 1원/타 금액 결제·재사용 paymentId ④ 웹훅 위조 ⑤ XSS(사용자 입력 글·닉네임). 각 시나리오에 현재 방어가 되는지, 뚫리면 최소 수정 코드를 제시.
```

### 6.5 폰 개발의 실전 팁

- **한 번에 한 기능**: 클라우드 세션에 "이번엔 PWA만"처럼 범위를 좁힌다. 폰에서 큰 diff는 읽기 어렵다.
- **커밋 메시지 = 배포 노트**: 머지 후 Cloudflare 배포 목록에서 어떤 변경이 언제 나갔는지 추적.
- **Preview 브랜치 습관**: 위험한 변경은 `feat/xxx` 브랜치 → Preview URL을 폰으로 열어 확인 → main 머지.
- **시크릿은 채팅에 붙이지 않는다**: 대시보드에 직접 입력.
- **AI가 만든 SQL은 반드시 SQL Editor에서 실행 전에 읽는다** — 특히 `drop`, `grant`, `security definer`.
- **Supabase 대시보드도 '데스크톱 사이트' 모드**로 열면 표·정책 편집이 편하다.
- **백업**: 유료화 전 `pg_dump`(또는 Supabase 백업, Pro부터 자동 백업 [S10])과 GitHub 히스토리.
---

## 7. 로드맵(Phase 0/1/2)과 비용 시뮬레이션

> **복무 종료 시점은 확인되지 않았다.** 그래서 일정은 "복무 종료 시점 T" 기준 상대 표기로 적는다(수능은 2027-11-18). Phase 1은 복무가 끝날 때까지, 유료 스위치는 복무 종료 후 T+0에 켠다.

### 7.1 단계별 목표

| | Phase 0 — 뼈대 (지금~2027-01) | Phase 1 — 무료 베타 (복무 중) | Phase 2 — 유료화 (복무 종료 후) |
|---|---|---|---|
| 상태 | 개발 시작 | **100% 무료, 결제·광고·후원·스폰서 0** | 판매 개시 |
| 근거 | — | 군인복무기본법 제30조(영리행위 금지) [S37] | 사업자등록 후 |
| 플랫폼 | Cloudflare Pages + Supabase Free | 동일 | + Supabase Pro(선택) + PortOne V2 |
| 로그인 | 카카오(Supabase) | 동일 | 동일 |
| 콘텐츠 | 무료 카드 70~120장 + 유료 스키마만 준비 | 탐라 120카드 + 박봄 개념 정리(직접 재작성) | 유료 카드 100~300장 추가 |
| 학습 기능 | 오늘·복습·오답·PWA | + 히트맵·모의고사·친구 대결 | + 유료 전용 비교 카드·PDF |
| 운영 | 폰에서 테스트 | 지인·오르비·X·인스타 공유(영리 목적 아님) | 가격 실험, 환불 대응 |
| 비용 | 0원 + AI 구독 | 0원 + AI 구독 | PG수수료·세금·(선택) Pro |
| 완료 기준 | iPhone에서 로그인·동기화·오프라인 동작 | 리텐션·정답률 데이터 4주+ 확보, DAU 50+ | 첫 유료 결제 1건·환불 1건 정상 처리 |

- **Phase 1에서도 하지 말 것**: 유료 결제 버튼, "후원하기", 광고(애드센스 포함), 스폰서 링크, 제휴 마케팅, 사업자등록. (기부 버튼·크라우드펀딩 링크는 GitHub Pages 약관상 허용이지만 [S9], 군인은 영리행위 금지라 Phase 1에서는 안 하는 게 안전하다.)
- **Phase 1에서 해도 되는 것**: 무료 학습 공유, X·인스타에 링크 게시, "곧 유료 예정" **대기자 명단(이메일 대신 카카오 로그인)** 수집 — 결제·판매가 아니므로.
- **Phase 2 시작 순서(복무 종료 직후)**: ① 홈택스 사업자등록(간이과세) → ② PortOne 가입·비즈니스 정보·전자결제 신청(추천패키지) → ③ PG·카드사 심사(내내 2~4주 잡음) → ④ 사이트 하단 사업자 정보·약관·방침·환불 정책 게시 → ⑤ `products` 가격 확정 → ⑥ `PAYMENTS_ENABLED=true` → ⑦ 테스트 결제(소액) → ⑧ 카드 취소·환불 시나리오 점검 [S23][S24][S27].

### 7.2 비용 시뮬레이션 (환율 1,335.4원/$ [S58])

**고정비**

| 항목 | Phase 0·1 (월) | Phase 2 (월) | 비고 |
|---|---|---|---|
| Cloudflare Pages | 0원 | 0원 | 정적 무제한, 빌드 500회/월 [S1] |
| Supabase | 0원 | 0원 → 필요 시 33,385원 | Pro $25, 정지 없음 [S10] |
| 도메인 | 약 1,100~1,500원(연 1.3~1.8만 원 가정) | 동일 | Cloudflare Registrar 등(가격은 구매처 확인, 미확인) |
| Claude Pro | 26,708원($20) 또는 연 22,702원($17/월 환산, 연 $200) | 동일 | [S47] |
| ChatGPT Plus(대안) | 26,708원($20) | 동일 | [S50] |
| PortOne | 0원 | 0원(월 순거래 < 5,000만 원) | Growth1 100,000원/월 [S24] |
| PG 가입비 | — | **0원**(추천패키지) 또는 220,000원+연 110,000원 | [S25][S22] |
| 사업자등록 | — | 0원 | 홈택스 |
| 합계(초기) | **약 2.7만 원/월** | **약 2.7~6.0만 원/월** | AI 구독 포함 |

**수수료 후 실수령액(카드 3.4% + VAT = 실효 3.74%, 토스 일반 등급 기준 [S22])**

| 판매가 | PG 수수료 | 실수령 | 비고 |
|---|---|---|---|
| 4,900원(월) | 183원 | 4,717원 | 정기결제는 추후 |
| **19,900원(시즌패스)** | **744원** | **19,156원** | 권장 시작 가격(제안) |
| 29,900원 | 1,118원 | 28,782원 | 상위 플랜 실험용 |

- 영·중소 우대수수료는 신규 사업자가 일단 일반 등급으로 시작하고, 국세청 명단으로 반기마다 자동 반영·차액 환급된다 [S22]. 첫해는 3.4%로 계산하는 것이 안전하다.
- 간이과세 부가세는 매출의 약 3%(정보통신업 가정)이고 공급대가 4,800만 원 미만이면 납부면제다 [S35][S36]. 1,000명(1,990만 원)까지는 부가세 면제 구간.

**매출 시나리오(시즌패스 19,900원, Claude Pro만 지출)**

| 유료 사용자 | GMV | PG 수수료 | 실수령 | 고정비 차감 후 |
|---|---|---|---|---|
| 2명 | 39,800원 | 1,489원 | 38,311원 | +11,603원 (Claude 구독료 상쇄) |
| 10명 | 199,000원 | 7,443원 | 191,557원 | +164,849원 |
| 30명 | 597,000원 | 22,328원 | 574,672원 | +547,964원 |
| 100명 | 1,990,000원 | 74,426원 | 1,915,574원 | +1,888,866원 |
| 300명 | 5,970,000원 | 223,278원 | 5,746,722원 | +5,720,014원 |
| 1,000명 | 19,900,000원 | 744,260원 | 19,155,740원 | +19,129,032원 |
| 2,600명 | 51,740,000원 | 1,935,076원 | 49,804,924원 | PortOne Growth1 10만 원/월 발생 [S24] |

- **손익분기**: Claude Pro 구독료(26,708원)를 시즌패스로 상쇄하려면 **월 2명**(19,156×2=38,312원). Supabase Pro($25=33,385원)까지 올리면 **월 2명 추가**.
- 세무: 매출 1,990만 원이면 간이과세 납부면제지만 **종합소득세 신고 대상**이다. 소득세는 누진세율(6%부터)이라 매출이 커지면 세금·기장 비용을 따로 잡는다(세무사 확인).
- **가격은 제안이다.** Phase 2 첫 4주는 19,900원 단일 상품으로 시작 → 전환율·환불률 보고 조정.

### 7.3 KPI와 의사결정 문턱

| 문턱 | 신호 | 행동 |
|---|---|---|
| Phase 1 중단 기준 | 1개월 후 D7 리텐션 < 10%, 로그인 전환 < 5% | 기능을 줄이고 "오늘의 복습" 하나에 집중 |
| Supabase Free 졸업 | 프로젝트 정지 안내 메일, DB 500MB 80%, egress 5GB 80% | Pro $25 [S10][S11] |
| Cloudflare 유료화 | 빌드 450회/월 초과 | Pages Pro(빌드 5,000회) [S1] |
| PortOne 유료 플랜 | 월 순거래 4,500만 원 초과 | Growth1 100,000원/월 [S24] |
| 정기결제 도입 | 월 구독 수요 확인(설문) | 빌링 계약·리스크 심사 → PortOne V2 빌링 |
| 유료 전환 | 무료→유료 3% 미만 | 가격·무료 범위 조정. 유료 기능이 아니라 "시간 절약"을 판다 |

---

## 8. 복붙용 SQL · 코드

> 그대로 붙여도 되지만 **실행 전에 한 번 읽고**, 실행은 Supabase SQL Editor에서 한다. 2차 확인 없이 공식 문서 기준으로 작성한 초안이며, Edge Function 코드의 통화 표기·상태 문자열은 실제 응답으로 한 번 더 확인한다(§10).

### 8.1 스키마 + RLS (`supabase/migrations/0001_init.sql`)

```sql
-- ★ Supabase SQL Editor에서 실행. 모든 테이블 RLS ON + revoke + 최소 grant.
create extension if not exists pgcrypto;

-- 1) 프로필 (표시용 닉네임·아바타만)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- 2) 카드별 복습 상태 (간격반복)
create table if not exists public.card_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  box smallint not null default 0 check (box between 0 and 6),
  ease numeric(4,2) not null default 2.50 check (ease between 1.30 and 3.00),
  interval_days integer not null default 0 check (interval_days >= 0),
  due_at timestamptz not null default now(),
  reps integer not null default 0 check (reps >= 0),
  lapses integer not null default 0 check (lapses >= 0),
  bookmarked boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
alter table public.card_state enable row level security;
revoke all on table public.card_state from anon, authenticated;
grant select, insert, update, delete on table public.card_state to authenticated;
create policy "card_state_own" on public.card_state
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3) 풀이 로그 (append-only)
create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  unit text,
  is_correct boolean not null,
  choice text,
  confidence smallint check (confidence between 1 and 3),
  mode text not null default 'feed' check (mode in ('feed','review','quiz','exam')),
  created_at timestamptz not null default now()
);
alter table public.attempts enable row level security;
revoke all on table public.attempts from anon, authenticated;
grant select, insert on table public.attempts to authenticated;  -- 수정·삭제 권한 없음
create policy "attempts_select_own" on public.attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "attempts_insert_own" on public.attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create index if not exists attempts_user_time_idx on public.attempts (user_id, created_at desc);
create index if not exists attempts_user_card_idx on public.attempts (user_id, card_id);

-- 4) 학습자가 쓴 글
create table if not exists public.user_posts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  unit text,
  created_at timestamptz not null default now()
);
alter table public.user_posts enable row level security;
revoke all on table public.user_posts from anon, authenticated;
grant select, insert, delete on table public.user_posts to authenticated;
create policy "user_posts_own" on public.user_posts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5) 단원별 통계 뷰 (RLS 적용: security_invoker)
create or replace view public.v_unit_stats with (security_invoker = true) as
select
  user_id,
  coalesce(unit, '미분류') as unit,
  count(*) as attempt_count,
  count(*) filter (where is_correct) as correct_count,
  round(100.0 * count(*) filter (where is_correct) / count(*), 1) as accuracy
from public.attempts
group by user_id, coalesce(unit, '미분류');
revoke all on table public.v_unit_stats from anon, authenticated;
grant select on table public.v_unit_stats to authenticated;

-- 6) 상품(가격의 단일 진실)
create table if not exists public.products (
  id text primary key,
  name text not null,
  amount integer not null check (amount > 0),
  currency text not null default 'KRW',
  duration_days integer,
  expires_at timestamptz,               -- 고정 만료(시즌패스) 예: 2027-11-18 23:59:59+09
  is_active boolean not null default true
);
alter table public.products enable row level security;
revoke all on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
create policy "products_read_active" on public.products
  for select to anon, authenticated using (is_active);
insert into public.products (id, name, amount, currency, expires_at)
values ('pass_2028', '2028 통합사회 시즌패스', 19900, 'KRW', '2027-11-18T23:59:59+09:00')
on conflict (id) do nothing;

-- 7) 주문 (쓰기는 Edge Function만; 탈퇴 시 user_id만 NULL, 기록은 보존)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  product_id text not null references public.products(id),
  amount integer not null check (amount > 0),
  currency text not null default 'KRW',
  status text not null default 'pending'
    check (status in ('pending','paid','cancelled','refunded','failed')),
  payment_id text not null unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
revoke all on table public.orders from anon, authenticated;
grant select on table public.orders to authenticated;
create policy "orders_select_own" on public.orders
  for select to authenticated using ((select auth.uid()) = user_id);
-- INSERT/UPDATE 정책 없음 → service_role만.

-- 8) 유료 권한
create table if not exists public.entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id),
  status text not null default 'active' check (status in ('active','revoked','expired')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  payment_id text,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
alter table public.entitlements enable row level security;
revoke all on table public.entitlements from anon, authenticated;
grant select on table public.entitlements to authenticated;
create policy "entitlements_select_own" on public.entitlements
  for select to authenticated using ((select auth.uid()) = user_id);
-- INSERT/UPDATE 정책 없음 → service_role만.

-- 9) 유료 카드 (원문은 여기에만)
create table if not exists public.premium_cards (
  id text primary key,
  unit text not null,
  area text,
  source_tag text,
  is_free boolean not null default false,   -- 무료 미리보기 카드
  sort integer not null default 0,
  payload jsonb not null,                   -- { question, options, answer, explanation, compare? }
  created_at timestamptz not null default now()
);
alter table public.premium_cards enable row level security;
revoke all on table public.premium_cards from anon, authenticated;
grant select on table public.premium_cards to authenticated;

create or replace function public.has_active_entitlement()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.entitlements e
    where e.user_id = (select auth.uid())
      and e.status = 'active'
      and (e.expires_at is null or e.expires_at > now())
  );
$$;
revoke all on function public.has_active_entitlement() from public, anon;
grant execute on function public.has_active_entitlement() to authenticated;

create policy "premium_cards_read_free_or_paid" on public.premium_cards
  for select to authenticated
  using (is_free or public.has_active_entitlement());
```

### 8.2 RLS 회귀 테스트 (`tests/rls_test.sql` — SQL Editor에서 사용자 A/B id를 바꿔 실행)

```sql
-- 준비: 실제 auth.users의 두 uuid로 교체
-- select id from auth.users limit 2;

-- (1) 로그아웃(anon) 상태 흉내: premium_cards/attempts/orders/entitlements는 0건이어야
set role anon;
select count(*) as anon_premium_cards from public.premium_cards;   -- 기대: 0
select count(*) as anon_orders       from public.orders;           -- 기대: 0 (권한 오류도 OK)
reset role;

-- (2) 사용자 A(유료 아님): premium_cards 0건, B의 card_state 0건
select set_config('request.jwt.claims', '{"sub":"<USER_A_UUID>","role":"authenticated"}', true);
set role authenticated;
select count(*) as a_premium_cards from public.premium_cards;     -- 기대: 0
select count(*) as a_sees_b_card  from public.card_state where user_id = '<USER_B_UUID>'; -- 기대: 0
-- (3) A가 B의 행을 수정 시도: 0 rows affected
update public.card_state set box = 6 where user_id = '<USER_B_UUID>';  -- 기대: UPDATE 0
reset role;

-- (4) A에게 유료 권한 부여 후: premium_cards > 0
-- insert into public.entitlements (user_id, product_id, status, expires_at)
-- values ('<USER_A_UUID>', 'pass_2028', 'active', '2027-11-18T23:59:59+09:00');
-- 위 (2) 반복 → 기대: > 0
```

### 8.3 SM-2 변형 (`schedule.js`)

```js
// grade: 0=다시, 1=어려움, 2=알맞음, 3=쉬움
export function schedule(s = {}, grade, now = new Date()) {
  let ease = s.ease ?? 2.5;
  let interval = s.interval_days ?? 0;
  let reps = s.reps ?? 0;
  let lapses = s.lapses ?? 0;
  let box = s.box ?? 0;

  if (grade === 0) {
    lapses += 1; reps = 0; box = 0;
    ease = Math.max(1.3, ease - 0.2);
    return { ease: +ease.toFixed(2), interval_days: 0, reps, lapses, box,
             due_at: new Date(now.getTime() + 10 * 60 * 1000).toISOString() };
  }
  if (grade === 1) {
    ease = Math.max(1.3, ease - 0.15);
    interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
  } else if (grade === 2) {
    interval = reps === 0 ? 1 : reps === 1 ? 6 : Math.round(interval * ease);
  } else {
    ease = Math.min(3.0, ease + 0.15);
    interval = reps === 0 ? 2 : reps === 1 ? 8 : Math.round(interval * ease * 1.3);
  }
  reps += 1;
  box = Math.min(6, box + 1);
  const due = new Date(now);
  due.setDate(due.getDate() + interval);
  due.setHours(6, 0, 0, 0); // 아침 6시에 모아 보여 주기
  return { ease: +ease.toFixed(2), interval_days: interval, reps, lapses, box, due_at: due.toISOString() };
}
```

### 8.4 Edge Functions (Deno) — `create-order` / `verify-payment` / `portone-webhook`

**시크릿(대시보드 Edge Functions → Secrets 또는 `supabase secrets set`)**
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PORTONE_API_SECRET`, `PORTONE_WEBHOOK_SECRET`
**클라이언트 공개값**: `supabaseUrl`, publishable key, `PORTONE_STORE_ID`, `PORTONE_CHANNEL_KEY`, `PAYMENTS_ENABLED`

```ts
// supabase/functions/create-order/index.ts
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "https://tongsa-2028.pages.dev", // 실제 도메인
  "Access-Control-Allow-Headers": "authorization, content-type, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json", ...CORS } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  const { productId } = await req.json().catch(() => ({}));
  if (!productId) return json({ error: "productId required" }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: product } = await admin.from("products")
    .select("id,name,amount,currency,is_active").eq("id", productId).eq("is_active", true).maybeSingle();
  if (!product) return json({ error: "no_product" }, 404);

  const paymentId = `tongsa_${crypto.randomUUID()}`;
  const { error } = await admin.from("orders").insert({
    user_id: user.id, product_id: product.id, amount: product.amount,
    currency: product.currency, payment_id: paymentId,
  });
  if (error) return json({ error: "order_insert_failed" }, 500);

  return json({
    paymentId, amount: product.amount, orderName: product.name,
    currency: "CURRENCY_KRW", // PortOne.requestPayment용 표기
  });
});
```

```ts
// supabase/functions/verify-payment/index.ts
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "https://tongsa-2028.pages.dev",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json", ...CORS } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  const { paymentId } = await req.json().catch(() => ({}));
  if (!paymentId) return json({ error: "paymentId required" }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: order } = await admin.from("orders")
    .select("*").eq("payment_id", paymentId).eq("user_id", user.id).maybeSingle();
  if (!order) return json({ error: "order_not_found" }, 404);
  if (order.status === "paid") return json({ ok: true, already: true });

  const res = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `PortOne ${Deno.env.get("PORTONE_API_SECRET")}` },
  });
  if (!res.ok) return json({ error: "portone_lookup_failed" }, 502);
  const payment = await res.json();

  const currencyOk = payment.currency === "KRW" || payment.currency === "CURRENCY_KRW";
  if (payment.status !== "PAID" || payment.amount?.total !== order.amount || !currencyOk) {
    await admin.from("orders").update({ status: "failed" }).eq("id", order.id).eq("status", "pending");
    return json({ error: "amount_or_status_mismatch" }, 409);
  }

  await admin.from("orders").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", order.id);

  const { data: product } = await admin.from("products")
    .select("duration_days,expires_at").eq("id", order.product_id).single();
  const expiresAt = product?.expires_at ??
    (product?.duration_days ? new Date(Date.now() + product.duration_days * 86400_000).toISOString() : null);

  const { error: entErr } = await admin.from("entitlements").upsert({
    user_id: user.id, product_id: order.product_id, status: "active",
    expires_at: expiresAt, payment_id: paymentId,
  }, { onConflict: "user_id,product_id" });
  if (entErr) return json({ error: "entitlement_failed" }, 500);

  return json({ ok: true });
});
```

```ts
// supabase/functions/portone-webhook/index.ts  ← ★ 대시보드에서 verify_jwt=false 로 설정
import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  const raw = await req.text();                       // 서명 검증에는 원문 문자열이 필요
  if (!(await verifyWebhook(Deno.env.get("PORTONE_WEBHOOK_SECRET")!, raw, req.headers))) {
    return new Response("bad signature", { status: 400 });
  }
  const evt = JSON.parse(raw);
  const paymentId = evt?.data?.paymentId;
  if (!paymentId) return new Response("ignored", { status: 200 });

  // 서명이 맞아도 내용을 믿지 않고 PortOne에서 다시 조회한다 (공식 권장 전략)
  const res = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `PortOne ${Deno.env.get("PORTONE_API_SECRET")}` },
  });
  if (!res.ok) return new Response("lookup failed", { status: 200 });
  const payment = await res.json();

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: order } = await admin.from("orders").select("*").eq("payment_id", paymentId).maybeSingle();
  if (!order) return new Response("no order", { status: 200 });

  if (payment.status === "PAID" && payment.amount?.total === order.amount) {
    if (order.status !== "paid") {
      await admin.from("orders").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", order.id);
    }
    if (order.user_id) {
      const { data: product } = await admin.from("products")
        .select("duration_days,expires_at").eq("id", order.product_id).single();
      const expiresAt = product?.expires_at ??
        (product?.duration_days ? new Date(Date.now() + product.duration_days * 86400_000).toISOString() : null);
      await admin.from("entitlements").upsert({
        user_id: order.user_id, product_id: order.product_id, status: "active",
        expires_at: expiresAt, payment_id: paymentId,
      }, { onConflict: "user_id,product_id" });
    }
  } else if (payment.status === "CANCELLED") {          // 전액 취소만 권한 회수 (부분 취소 정책은 별도 결정)
    await admin.from("orders").update({ status: "refunded" }).eq("id", order.id);
    if (order.user_id) {
      await admin.from("entitlements").update({ status: "revoked" })
        .eq("user_id", order.user_id).eq("product_id", order.product_id).eq("payment_id", paymentId);
    }
  }
  return new Response("ok", { status: 200 });
});

// Standard Webhooks 검증: HMAC-SHA256(base64decode(secret), `${id}.${ts}.${rawBody}`)
async function verifyWebhook(secret: string, raw: string, headers: Headers): Promise<boolean> {
  const id = headers.get("webhook-id");
  const ts = headers.get("webhook-timestamp");
  const sig = headers.get("webhook-signature");
  if (!id || !ts || !sig) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - Number(ts)) > 300) return false;

  const keyBytes = Uint8Array.from(atob(secret.replace(/^whsec_/, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${raw}`)));
  const expected = btoa(String.fromCharCode(...mac));

  return sig.split(" ").some((part) => {
    const i = part.indexOf(",");
    if (i < 0 || part.slice(0, i) !== "v1") return false;
    const got = part.slice(i + 1);
    if (got.length !== expected.length) return false;
    let diff = 0;
    for (let k = 0; k < got.length; k++) diff |= got.charCodeAt(k) ^ expected.charCodeAt(k);
    return diff === 0;
  });
}
```

### 8.5 PWA — `manifest.webmanifest`, `sw.js`, `_headers`

```json
{
  "id": "/",
  "name": "통사 탐라 — 2028 통합사회",
  "short_name": "통사 탐라",
  "lang": "ko",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#0b0f14",
  "theme_color": "#0b0f14",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

```js
// sw.js
const CACHE = "tongsa-v1";
const SHELL = ["/", "/index.html", "/styles.css", "/app.js", "/config.js", "/manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;     // Supabase·카카오 등 외부는 가로채지 않는다
  if (req.mode === "navigate") {                       // 오프라인이면 앱 셸로
    e.respondWith(fetch(req).catch(() => caches.match("/index.html")));
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
```

```
# _headers (Cloudflare Pages)
/sw.js
  Cache-Control: no-cache
/manifest.webmanifest
  Content-Type: application/manifest+json
```

### 8.6 클라이언트 결제 호출 스켈레톤 (Phase 2)

```js
// PAYMENTS_ENABLED=false 동안에는 호출되지 않는다.
async function buyPass() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return startLogin();
  const auth = { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" };

  // 1) 서버가 주문서를 만든다(금액은 서버의 products가 결정)
  const orderRes = await fetch(`${FN_BASE}/create-order`, {
    method: "POST", headers: auth, body: JSON.stringify({ productId: "pass_2028" }),
  });
  const order = await orderRes.json();
  if (!orderRes.ok) throw new Error(order.error);

  // 2) PortOne 결제창
  const pay = await PortOne.requestPayment({
    storeId: PORTONE_STORE_ID, channelKey: PORTONE_CHANNEL_KEY,
    paymentId: order.paymentId, orderName: order.orderName,
    totalAmount: order.amount, currency: "CURRENCY_KRW", payMethod: "CARD",
  });
  if (pay.code != null) throw new Error(`결제 취소/실패: ${pay.code} ${pay.message}`);

  // 3) 서버 검증(금액·상태 대조 후 entitlements 기록)
  const verifyRes = await fetch(`${FN_BASE}/verify-payment`, {
    method: "POST", headers: auth, body: JSON.stringify({ paymentId: order.paymentId }),
  });
  const verify = await verifyRes.json();
  if (!verifyRes.ok) throw new Error(verify.error);

  // 4) 권한 재조회 후 유료 카드 로드
  await loadEntitlement();
  await loadPremiumCards();
}
```

---

## 9. 검증 출처 (2026-12-25 열람)

**호스팅·백엔드**
- [S1] Cloudflare Pages Limits — https://developers.cloudflare.com/pages/platform/limits/
- [S2] Cloudflare Pages Functions Pricing — https://developers.cloudflare.com/pages/functions/pricing/
- [S3] Cloudflare 상업 이용 조항 정리(계약 원문 인용) — https://convika.com/compare/cloudflare-pages-commercial-use/
- [S4] Vercel Terms of Service — https://vercel.com/legal/terms
- [S5] Vercel Pro Plan 문서 — https://vercel.com/docs/plans/pro-plan
- [S6] Vercel Hobby Plan 문서 — https://vercel.com/docs/plans/hobby
- [S7] Vercel Pricing — https://vercel.com/pricing
- [S8] GitHub Pages limits — https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- [S9] GitHub Terms for Additional Products and Features (Pages) — https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
- [S10] Supabase Pricing — https://supabase.com/pricing
- [S11] Supabase Project Pausing — https://supabase.com/docs/guides/platform/free-project-pausing
- [S12] Supabase Billing — https://supabase.com/docs/guides/platform/billing-on-supabase
- [S14] Supabase Row Level Security — https://supabase.com/docs/guides/database/postgres/row-level-security
- [S15] Supabase Splinter: RLS References user_metadata — https://supabase.github.io/splinter/0015_rls_references_user_metadata/

**카카오 로그인**
- [S13] Supabase: Sign in with Kakao — https://supabase.com/docs/guides/auth/social-sign-in/auth-kakao
- [S16] Kakao Developers: 앱 설정 > 앱 (비즈 앱·개인 개발자 비즈 앱·리다이렉트 URI) — https://developers.kakao.com/docs/ko/app-setting/app
- [S17] Kakao DevTalk: 사업자 번호 없이 비즈 앱 (2019 FAQ) — https://devtalk.kakao.com/t/how-can-i-switch-to-a-biz-app-if-i-do-not-have-any-business-registration-number/71983
- [S18] Kakao DevTalk: 동의항목 심사·개인개발자 비즈앱(2025-02) — https://devtalk.kakao.com/t/topic/142600
- [S19] Kakao DevTalk: 개인개발자 비즈앱은 이메일만 추가(2025-12) — https://devtalk.kakao.com/t/topic/147748
- [S20] Kakao DevTalk: 개인 개발자 비즈앱 전환 방식 변경(2026-07) — https://devtalk.kakao.com/t/topic/150899
- [S21] Kakao DevTalk: 인스타그램 웹뷰 카카오 로그인(2025-08) — https://devtalk.kakao.com/t/id-pw/145725

**결제·세무·법규**
- [S22] 토스페이먼츠 PG 수수료 — https://www.tosspayments.com/about/fee
- [S23] 토스페이먼츠: 카드사 심사 체크리스트(2026-10-06) — https://www.tosspayments.com/blog/articles/53711
- [S24] 포트원 요금제 — https://www.portone.io/pricing
- [S25] 포트원: 추천패키지 PG 가입비 무료 — https://help.portone.io/content/content200013
- [S26] 포트원 개발자센터: 결제 연동 준비하기(V2) — https://developers.portone.io/opi/ko/integration/ready/readme.md?v=v2
- [S27] 포트원 개발자센터: 인증 결제 연동하기(V2) — https://developers.portone.io/opi/ko/integration/start/v2/checkout.md?v=v2
- [S28] 포트원 개발자센터: 웹훅 연동하기(V2) — https://developers.portone.io/opi/ko/integration/webhook/readme-v2.md
- [S29] 카카오페이: 온라인 쇼핑몰 가맹점 신청 안내 — https://partner.kakaopay.com/partner/online/application-information?mall_type=standalone
- [S30] 공정거래위원회: 통신판매업 신고 면제 기준에 대한 고시 — https://www.law.go.kr/LSW/admRulInfoR.do?admRulSeq=2100000210384
- [S31] 전자상거래 등에서의 소비자보호에 관한 법률(2026-07-21 시행) — https://www.law.go.kr/LSW/lsInfoR.do?efYd=20260721&lsiSeq=282793
- [S32] 전자상거래법 시행령(2026-12-01 시행, 제21조의2) — https://www.law.go.kr/LSW/lsInfoR.do?efYd=20261201&lsiSeq=292285
- [S33] 개인정보 보호법(2025-10-02 시행, 제28조의8~제30조) — https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&efYd=20251002&lsiSeq=270351
- [S34] 개인정보 보호법 시행령 제31조(2026-11-10 시행) — https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&chrClsCd=010202&efYd=20251002&joNo=003000&lsiSeq=273745&urlMode=lsInfoP
- [S35] 국세청: 간이과세자 기준 Q&A — https://call.nts.go.kr/call/qna/selectQnaInfo.do?ctgId=CTG11937&mi=1329
- [S36] 국세청: 2026년 부가가치세 신고안내 매뉴얼 — https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=46d636c4ff6b4f035a82ab518eabc553
- [S37] 군인의 지위 및 복무에 관한 기본법 제30조 — https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EA%B5%B0%EC%9D%B8%EC%9D%98%EC%A7%80%EC%9C%84%EB%B0%8F%EB%B3%B5%EB%AC%B4%EC%97%90%EA%B4%80%ED%95%9C%EA%B8%B0%EB%B3%B8%EB%B2%95/%EC%A0%9C30%EC%A1%B0
- [S63] 국세청: 사업자등록·통신판매 등록 FAQ — https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=40580&nttSn=1322103
- [S61] 센티프: PG 심사 기간 비교(2026-12-05) — https://sentif.ai/blog/toss-payments-review-period
- [S62] 똑똑한개발자: 토스페이먼츠 수수료와 가입 방법(2026-05-24) — https://www.toktokhan.dev/insight/%ED%86%A0%EC%8A%A4%ED%8E%98%EC%9D%B4%EB%A8%BC%EC%B8%A0-%EC%88%98%EC%88%98%EB%A3%8C-%EA%B0%80%EC%9E%85%EB%B0%A9%EB%B2%95
- [S64] 수금e: 토스페이먼츠 수수료·가입비(포트원 경유 공시, 확인일 2026-12-21) — https://sugume.kr/pg/tosspayments
- [S65] 부가가치세법 제8조(사업자등록) — https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EB%B6%80%EA%B0%80%EA%B0%80%EC%B9%98%EC%84%B8%EB%B2%95/%EC%A0%9C8%EC%A1%B0

**대안 결제·MoR**
- [S38] Cortexys: Lemon Squeezy·Polar·Creem·Paddle 한국 판매자 비교(2026-12-08 업데이트) — https://blog.cortexys.team/lemon-squeezy-polar-creem-paddle-korea-seller-comparison
- [S39] developpotato: Stripe 대안 4곳 비교(2026-10-19) — https://developpotato.com/stripe-alternative-korea-payments/
- [S40] 일취월장: Stripe 한국 대안 판별표(2026-11-14) — https://blog.eone.one/dev/lemon-squeezy-paddle-polar-korea/
- [S41] 리틀리 판매 수수료 안내 — https://sales-promotion.litt.ly/
- [S42] 리틀리 블로그: 판매 전 체크리스트(2026-05-14) — https://start.litt.ly/blog/littly-selling-checklist-before-start
- [S43] 래피드 — https://www.latpeed.com/ · 래피드 vs 다큐라이즈 요금 비교 — https://docurise.io/ko/blog/latpeed-vs-docurise
- [S44] 텀블벅 헬프: 프로젝트 수수료 — https://help.tumblbug.com/ko/articles/%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%EC%88%98%EC%88%98%EB%A3%8C%EB%8A%94-%EC%96%BC%EB%A7%88%EC%9D%B8%EA%B0%80%EC%9A%94-41c91590

**폰 개발·Claude/ChatGPT·PWA**
- [S45] Claude Code Docs: Use Claude Code in the cloud — https://code.claude.com/docs/en/claude-code-on-the-web
- [S46] Claude Code Docs: Get started with Claude Code in the cloud — https://code.claude.com/docs/en/web-quickstart
- [S47] Claude Plans & pricing — https://claude.com/pricing
- [S48] Claude iOS 앱 리디자인(탭·Code·Artifacts, 2026-11-22) — https://insertfuture.com/en/article/claude-mobile-app-redesign-tabs · Code 탭은 클라이언트(2026-12-09) — https://vanja.io/claude-code-mobile-tabs/
- [S49] OpenAI Help: Using Codex with your ChatGPT plan — https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan
- [S50] ChatGPT/Codex Pricing — https://learn.chatgpt.com/docs/pricing
- [S51] OpenAI Help: Agentic tools in ChatGPT(2026-12-22) — https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt
- [S52] Artifacts vs Canvas 2026 정리(Canvas 종료 경위) — https://tryartifacts.com/blog/claude-artifacts-vs-chatgpt-canvas
- [S53] GitHub Docs: Using VS Code for the Web from GitHub (github.dev) — https://docs.github.com/en/codespaces/the-githubdev-web-based-editor
- [S54] GitHub Docs: GitHub Codespaces billing — https://docs.github.com/en/billing/concepts/product-billing/github-codespaces
- [S55] WebKit: Web Push for Web Apps on iOS and iPadOS — https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- [S56] Apple: Sending web push notifications in web apps and browsers — https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers.md
- [S57] 다몽: 웹앱 설치·푸시 조건과 한계(2026-12-13) — https://damong.co.kr/insight/25
- [S58] CURRENT Q: 원/달러 환율(한국은행 ECOS, 2026-12-24) — https://www.currentq.kr/fx/usd

**비교 대상**
- [S59] tongsax — https://tongsax.vercel.app/ (및 `/config.js`, `/legal.js`, `/posts.js`)
- [S60] 통사 탐라 120카드 프로토타입 — 공개 배포본 (2026-12-21)

---

## 10. 추측·미확인 항목 (사실과 구분)

| 항목 | 상태 | 확인 방법 |
|---|---|---|
| 개발자의 복무 종료 시점 | **미확인** — 일정을 상대 표기로 썼다 | 개발자 확인 |
| 19,900원·4,900원 가격, 무료 카드 70장 경계 | **제안(작성자 판단)** — 시장 검증 없음 | Phase 2 첫 4주 전환율·환불률 |
| 도메인 연 1.3~1.8만 원 | 가정 | 구매처 실시간 가격 |
| iOS 홈 화면 웹앱(PWA)과 Safari의 저장소 분리·OAuth 콜백 동작 | **버전 의존, 미확인** | 실제 iPhone에서 §3.6 체크리스트 |
| Supabase Edge Function의 PortOne 응답 `currency` 문자열("KRW" vs "CURRENCY_KRW"), `CANCELLED`/`PARTIAL_CANCELLED` 상태명 | 공식 문서 예시 기준이며, **실제 샌드박스 응답으로 확인 필요** | PortOne 테스트 채널로 1원 결제 후 응답 JSON 저장 |
| PortOne V2 `payMethod: "CARD"`가 간편결제 탭까지 띄우는지 | 채널(토스페이먼츠 등) 설정에 따라 다름 | 콘솔 채널 지원 결제수단 확인 |
| Polar의 한국 계좌 정산 경로 | 공식 문서에 경로 미기재 | Polar 지원 창구 문의 |
| Paddle의 국내 카드·카카오페이·네이버페이 지원 조건 | 2차 자료 기준 | Paddle 결제수단 문서·테스트 |
| 결제 기록 보존 기간(전자상거래법상 대금결제 기록 5년)의 구체 적용 | 법령 일반론 — **세무·법률 확인 필요** | 세무사 |
| 간이과세 업종 분류(정보통신업 vs 교육서비스업) | 부가가치율 둘 다 30%지만 표기는 세무서 확인 | 관할 세무서 |
| 만 14세 미만 가입·카카오 연령 확인 절차 | 약관으로 "만 14세 이상" 명시하는 방식 제안 | 개인정보보호위원회 가이드·법률 검토 |
| Claude Pro 사용량 한도에서 클라우드 세션 1회당 소모량 | Anthropic이 수치를 공개하지 않음 | 사용 중 Settings > Usage |
| tongsax의 향후 유료화 계획 | 알 수 없음 | — |

---

**다음 행동 3가지 (지금)**
1. Claude Pro(또는 이미 쓰는 ChatGPT Plus)로 §6.4 [P0]+[P1]+[P2]를 실행해 **Cloudflare Pages + Supabase 저장소 뼈대**를 올린다.
2. Kakao Developers 앱을 만들고 §3.2대로 **닉네임·프사만, 이메일 없이** 로그인을 붙인다(비즈앱 전환은 나중).
3. §8.1 SQL을 Supabase에 실행하고 §8.2 RLS 테스트를 통과시킨 뒤, **Phase 1 무료 베타**를 시작한다(결제 코드는 `PAYMENTS_ENABLED=false`로 잠가 둔다).
