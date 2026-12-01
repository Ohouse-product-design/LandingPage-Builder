# lp-spec 포맷 (v1)

Claude 가 기획서를 해석해 작성하는 **유일한 산출물**. HTML·CSS·레이아웃은 쓰지 않는다.
컴파일러(`lib/compile.mjs`)가 이 스펙을 빌더 표준 `LandingPageDoc` 으로 바꾸면서 프리셋 규칙을 강제하고,
렌더러가 빌더와 같은 React 컴포넌트로 HTML 을 굽는다.

```jsonc
{
  "source":  { "type": "url|doc|text", "ref": "<기획서 URL 또는 파일명/요약>" },
  "intent":  { "purpose": "신청 유도", "target": "이사 앞둔 신혼부부", "primaryAction": "견적 신청", "tone": ["신뢰", "간결"] },
  "assumptions": ["기획서에 없어서 가정한 내용 — 리뷰 셸에 그대로 노출"],
  "titleLayout": "center" | "split",         // 필수 · 페이지당 하나. center=[타이틀][에셋] 중앙 정렬 / split=[타이틀][에셋] 일렬(좌 텍스트·우 에셋)
  "autoLineBreak": true,                     // 선택. false 면 타이틀 자동 줄바꿈 끔 (기본 true)
  "assetPalette": "GenuineBlue",            // 선택. ODS 에셋 컬러 우선순위 (기본 GenuineBlue)
  "meta": { "slug": "moving-clean", "title": "SEO title ≤60", "description": "≤120", "category": "moving|rental|interior|other", "brand": "오늘의집" },
  "cta":  { "label": "견적 받기 (≤20, 동사형)", "href": "#apply" },
  "sections": [ /* 아래 프리셋들. header·sticky-cta·footer 는 생략하면 자동 추가 */ ]
}
```

## 섹션 프리셋

| preset | 필드 | items 필드 | 개수 |
|---|---|---|---|
| `hero` | `eyebrow≤20` `title≤48/3줄` `subtitle≤48/2줄` `cta≤20` `asset` `background`(선택, CSS 색/그라데이션 — 강조 배경은 ODS 팔레트 제한 없음) `backgroundTone: light\|dark`(그라데이션일 때 명시) | – | 1 (필수) |
| `usp` | `subtitle≤18` `title≤22/2줄` `layout: grid\|carousel` — 카드는 항상 `leading-asset`(에셋 40, 풀배경 카드 없음) | `tag≤12` `title≤20` `body≤40` `asset` | 2–6 (4) |
| `table` | `subtitle` `title` | `title≤24` `rows[4–6]≤32` `theme: grey\|blue\|green` — 행 텍스트가 좁으면(≈8자 이하) 모바일도 2열 나란히, 넓으면 1열 스택 (compile 자동) | 1–2 (2) |
| `review` | `subtitle` `title` `layout: carousel\|grid` | `rating 1–5` `title≤40/2줄` `body≤180` `meta[]` `author` | 3–8 (4) |
| `process` | `subtitle` `title` `layout: grid\|list` | `step≤4`(생략 시 01,02…) `title≤20` `body≤40` — **asset 없음(넘버링)** | 3–5 (4) |
| `cross-sell` | `subtitle` `title` | `title≤20/1줄` `body≤40` `asset` `href` `ctaLabel` | 2–4 (3) |
| `faq` | `subtitle` `title` | `q≤80` `a≤400` | 4–10 (4) |
| `usp`→`linkcard` | `card:"linkcard"` 또는 자동 | `title≤10` `moreHref` `moreLabel≤8` `links[2–5]{label≤24,url,actions[]}` | 2–4 |
| `usp`→`pillcard` (리스트 타입, **usp·조건 설명의 기본**) | 자동(≤14자 제목 + icon, 서브타이틀 ≤24자 선택) · 섹션 `tone: gray\|cases` | `title≤14/1줄` `body≤24/1줄`(선택) `icon`(24) | 2–5 |
| `table`→`kvcard` | 자동(단일 카드 + 단위 값) | `title≤24` `rows[3–8]` "라벨: 값" 또는 `{label≤12,value≤10,highlight}` `rail` | 1 |
| `process`/`usp`→`stepcard` | 자동(≥5단계·icon만·layout:list / icon+body) | `title≤20/2줄` `body≤24/1줄` `icon` `step` | 2–5 |
| `mockup` | `title≤30/2줄` `body≤60/2줄` `screen: {query\|id, files?:{mobile,desktop}}` — 이미지는 **Loom 캡처만**(mobile=web-375 / desktop=web-1024, 없으면 그 뷰포트 '화면 미정'+warn) | – | 0–4 |
| `cta-form` | `title` `subtitle≤24` `submit≤12` `fields[{label,placeholder,type}]` | – | 0–1 |
| `sticky-cta` | `label≤16` (생략 시 cta.label) | – | 자동 |

- **타이틀 줄바꿈은 하네스에 맡긴다.** `\n` 없이 쓰면 compile 이 Pretendard 실측 글자폭으로 모바일 폭을 재고, 쉼표·조사 뒤 등 의미 경계에서 균형 잡힌 2줄로 끊는다("다른 | 모습" 같은 수식어-명사 분리는 피함). 특정 위치에서 꼭 끊어야 할 때만 `\n` 을 직접 쓴다(그 경우 폭 초과만 검사).
- 카드 타이틀(1줄 ellipsis)은 폭을 넘으면 리포트 `warn` — 카피를 줄인다. 글자수는 줄바꿈 포함 `String.length`.
- 리뷰 본문 강조는 `**문구**` 1회 이하.
- 테이블 2개 비교 시 행 수를 맞추고, 오늘의집 쪽을 마지막(`blue` 또는 최강조 `green`)에 둔다.

## asset 표기

```jsonc
"asset": { "query": "이사 트럭", "alt": "이삿짐 트럭" }     // ODS 카탈로그 검색 (기본)
"asset": { "id": "AssetBellLargeGenuineBlueView2" }          // 확정 id
// `file` / `url` / `prompt`(생성형) 는 쓸 수 없음 → validate error. 카탈로그에 없으면 asset 을 비워 두고 제작 요청
// 글꼴 키(font / fontFamily / style 의 font-family) 도 금지 — 모든 텍스트는 Pretendard(ODS 타이포 토큰) 고정
"asset": "이사 트럭"                                          // query 축약형
"icon":  { "query": "자물쇠 보안" }                            // pillcard·stepcard 아이콘 → ODS 숏컷(Small SVG) 우선 검색
"screen": { "query": "이사 매칭 업체 목록" } 또는 { "id": "life-service/moving/matching-partner-list" }   // mockup 섹션 — id 는 `lp screens "키워드"` 로 검색, 이미지는 ~/Loom 의 web-375·web-1024 캡처를 slug 로 자동 탐색
"screen": { "id": "...", "files": { "mobile": "~/Loom/.../x-env-web-375-….png", "desktop": "~/Loom/.../x-env-web-1024-….png" } }  // 캡처 경로 직접 지정(Loom .loom/shots 안, 파일명에 env 포함). `screen.file` 은 폐지
"background": "#0B1A2E" 또는 "linear-gradient(180deg,#E9F6FF,#FFFFFF)"   // 히어로·콘텐츠 섹션의 **배경만** 자유 색. 버튼·카드·텍스트·에셋은 ODS 토큰 유지. 어두운 hex 면 텍스트 자동 흰색, 그라데이션은 backgroundTone 으로 지정
"palette": "blue" | "red" | "orange" | "green" | "mono"   // 섹션 아이콘 팔레트 틴트 (생략 시 페이지 assetPalette 계열 → 기본 blue)
"tone":  "cases"                                             // usp 섹션(리스트 타입) 배경 베리언츠(mint·pink·yellow·sky) — 명시했을 때만. 기본은 회색 일괄
```
