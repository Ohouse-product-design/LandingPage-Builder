# 4. UI 섹션 패턴 카탈로그 (Mobbin 레퍼런스 기반)

뱅킹 · 서비스(마켓플레이스) · 블로그 세 사이트 타입의 Mobbin 웹 섹션을 조사해(2026-12-01, 12개 쿼리 × 4건) 랜딩페이지에서 반복되는 섹션 패턴을 정리했다.
섹션 구성(`01-brief-and-compose.md` §2)에서 **기획 의도 → 패턴 → 빌더 프리셋** 순으로 매핑할 때 쓴다. 레퍼런스 링크는 `mobbin_url`(영구) — 이미지 URL 은 30일 만료라 적지 않았다.

| 지원 표기 | 뜻 |
|---|---|
| ✓ | 빌더 프리셋·카드 변형으로 그대로 구현 |
| △ | 가장 가까운 프리셋으로 대체 (차이를 `assumptions` 에 기록) |
| ✗ | 카탈로그에 없음 → `assumptions` "카탈로그 확장 후보" |

## A. 히어로 (ATF)

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| A1 | **중앙 타이틀 + 폰 목업** | 큰 헤드라인 중앙 → 서브 → 폰 1대(앱 화면) | 뱅킹 | [UGLYCASH](https://mobbin.com/sites/sections/afa853dc-d4cd-4910-a681-756999d6a738), [Aave](https://mobbin.com/sites/sections/fb1684ae-9a5f-473d-9c3c-961aa6d0e46d) | ✓ `hero` center + 바로 아래 `mockup` 섹션 |
| A2 | **좌 메시지 + 우 비주얼(split)** | 좌 타이틀·서브·입력/CTA, 우 사진 또는 3D | 뱅킹·서비스 | [Current](https://mobbin.com/sites/sections/64abb0b8-fe84-4318-b403-5b63fc9ccb86), [Kajabi](https://mobbin.com/sites/sections/898dbf00-85a0-4e13-b766-214d7d3b4ebd) | ✓ `hero` split |
| A3 | **히어로 안 체크리스트 카드** | 사진 배경 위 좌 메시지, 우측에 "무엇을 해드려요" 체크 5개 + CTA 카드 | 서비스 | [Airtasker](https://mobbin.com/sites/sections/2c48bf0b-3622-44fc-8fb1-76ff63d17cbb) | △ `hero` split + 바로 아래 `usp` pillcard(타이틀만) |
| A4 | **배경 사진 + 이메일 캡처** | 풀블리드 사진, 중앙 타이틀, 인라인 입력+버튼 | 서비스 | [Lassie](https://mobbin.com/sites/sections/eec3dcb7-4cde-4336-977c-2e8e53eafa84) | △ `hero` center + `cta-form` (풀블리드 사진 ✗) |
| A5 | **블로그 피처드 아티클** | 컬러 배경, "FEATURED" 라벨, 제목·요약·Read 버튼, 우 썸네일, 캐로셀 dot | 블로그 | [Kajabi](https://mobbin.com/sites/sections/c873b8f4-5ce2-45d2-88b4-d70fc8bd7bed), [Duolingo](https://mobbin.com/sites/sections/72daa5a9-9ba9-441f-80d5-c2bad152406e) | △ `hero` split (라벨은 eyebrow) |
| A6 | **카테고리 링크 히어로** | 좌 블로그 소개, 우 큰 카테고리 링크 4개(→) | 블로그 | [Claude](https://mobbin.com/sites/sections/35988206-f050-48e9-9221-6392575dce88) | △ `hero` + `usp` linkcard |

## B. 가치 제안 / 혜택

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| B1 | **아이콘 + 제목 + 한 줄 그리드(3×2)** | 작은 아이콘 위, 굵은 제목, 보조문 — 여백 많음 | 뱅킹 | [Mercury](https://mobbin.com/sites/sections/88f5b776-abaa-4d28-80e3-54a3d50332cc) | ✓ `usp` imgcard(leading-asset, 짧은 텍스트 → 밀도 그리드) |
| B2 | **혜택 카드 그리드(4×2, 보더 카드)** | 아이콘 + 제목 + 설명, 카드 테두리 | 뱅킹·서비스 | [Retool](https://mobbin.com/sites/sections/9efae6d9-c439-4918-8b5c-382c48051d5d), [PayPal](https://mobbin.com/sites/sections/cab8a9fd-2b1e-4d6d-843d-0bc3dad06ead) | ✓ `usp` imgcard |
| B3 | **벤토 그리드(큰 카드 2 + 작은 카드 3)** | 큰 카드에 이미지, 작은 카드에 체크리스트 | 뱅킹 | [Ramp](https://mobbin.com/sites/sections/9524d46a-8442-44f4-b766-bb5666879a61) | ✗ 벤토 → `usp` imgcard 4개로 대체, 확장 후보 |
| B4 | **혜택 아이콘 띠(5개 한 줄)** | 아웃라인 아이콘 + 두 줄 설명, 히어로 바로 아래 | 서비스 | [Airtasker](https://mobbin.com/sites/sections/2c48bf0b-3622-44fc-8fb1-76ff63d17cbb) | ✓ `usp` pillcard(타이틀만) 또는 밀도 그리드(홀수 → 가로 한 줄) |
| B5 | **카테고리 아이콘 그리드(5×2)** | 아웃라인 아이콘 + 라벨, 링크 | 서비스 | [Fiverr](https://mobbin.com/sites/sections/47806c5f-680d-4690-a44f-a65692ab15a6) | ✓ `usp` 밀도 그리드 / `cross-sell` listcard |
| B6 | **카테고리 사진 카드 레일** | 사진 썸네일 + 라벨, 가로 스크롤 화살표 | 서비스 | [Upwork](https://mobbin.com/sites/sections/1bc15947-cf5f-44f5-a444-ac9d47003bbc), [Fluz](https://mobbin.com/sites/sections/19748ab5-7b70-4814-9b5b-b0fa93ff7c92) | △ `cross-sell` 캐로셀(사진은 photo 스타일 에셋 필요) |

## C. 기능 소개 / 목업

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| C1 | **폰 2대 + 추상 배경** | 하늘색 배경, 폰 2대 나란히 | 뱅킹 | [Slush](https://mobbin.com/sites/sections/039d99ca-3adc-41ff-abff-661087ec40b8) | △ `mockup`(폰 1대) — 2대 ✗ |
| C2 | **타이틀 + CTA + 노트북 목업** | 중앙 타이틀·버튼 2개, 아래 랩톱 프레임 | 뱅킹 | [Mercury](https://mobbin.com/sites/sections/254b0eb2-65c8-440f-b3e3-a80cfd51012e) | ✗ 데스크톱 프레임 — 확장 후보(`mockup` web 변형) |
| C3 | **지그재그 기능 설명(좌 텍스트 / 우 화면 캡처)** | 블록마다 제목·설명 ↔ 화면 조각, 교차 배치 | 뱅킹 | [Base](https://mobbin.com/sites/sections/265e2039-a47a-492c-9cf8-87e053f1cd9f), [Mercury](https://mobbin.com/sites/sections/10a4163f-942e-4c7f-8ed0-9b3e714f91d9) | △ `mockup` 섹션을 2–3개 연속(지그재그 ✗) |
| C4 | **단계별 폰 화면 카드 3개** | 각 카드에 폰 화면 조각 + 단계 제목 + 설명 | 서비스 | [Airtasker](https://mobbin.com/sites/sections/f826ae26-068d-4c62-a1a2-b7ee79a8ecbf) | △ `process` 넘버링 카드(화면 조각 ✗) |

## D. 절차 / 사용 방법

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| D1 | **번호 리스트 + 우측 일러스트** | 1·2·3 제목+한 줄, 우측 큰 그림 | 서비스 | [Upwork](https://mobbin.com/sites/sections/d1e98775-6e57-43db-92e4-644e946f57ed) | ✓ `process` layout:list(stepcard) |
| D2 | **STEP 01 대형 카드(체크리스트 + 비주얼)** | 단계 라벨, 큰 제목, 체크 5개, CTA, 우 비주얼 | 서비스 | [Function](https://mobbin.com/sites/sections/7c72acdf-c8a3-425c-b7a6-2e0c487bb17c) | △ `process` + `usp` pillcard |
| D3 | **단계 카드 3개 가로** | (C4 와 동일) | 서비스 | Airtasker | ✓ `process` 카드형(홀수 → 가로 한 줄) |

## E. 비교 / 요금 / 조건

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| E1 | **2열 비교표(타사 vs 우리, 우리 열 강조)** | 행 라벨 / 타사 / 우리(컬러 배경) | 뱅킹 | [Klarna](https://mobbin.com/sites/sections/2fbd162e-ce2f-4374-9eb2-512341e15996) | ✓ `table` tablecard 2개(우리 쪽 blue/green) |
| E2 | **항목별 수수료 표(라벨: 값)** | 좌 설명 문단, 우 헤더 바 + 행 | 뱅킹 | [Wise](https://mobbin.com/sites/sections/ae007d64-9e80-470c-9a07-f94ad28628a4) | ✓ `table` kvcard |
| E3 | **경쟁사 로고 랭킹 표** | 로고 + 금액 + 차이, 수치 비교 | 뱅킹 | [Wise](https://mobbin.com/sites/sections/f15bb8d6-6d60-4032-b533-7e0e8aaf7395) | △ `table` tablecard (로고 ✗) |
| E4 | **요금제 카드 2개(체크리스트)** | Free/Pro, 가격, CTA, 체크 8개 | 뱅킹 | [Slash](https://mobbin.com/sites/sections/80f9900e-6a9b-4161-a546-d67a99415fdb) | △ `table` tablecard 2개 (가격 헤더·CTA ✗) |

## F. 신뢰 / 사회적 증거

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| F1 | **후기 카드 벽(masonry 3열)** | 아바타·이름·소속 + 본문, 높이 제각각 | 서비스 | [Amplemarket](https://mobbin.com/sites/sections/79b3d3ab-f670-424b-9fa4-475070d8094b) | △ `review` grid(균등 높이) |
| F2 | **후기 카드 레일 + 폼** | 좌 후기 캐로셀, 우 신청 폼 | 서비스 | [Amplemarket](https://mobbin.com/sites/sections/06a02f83-dc2b-4357-8d1a-65a40eb894e6) | △ `review` carousel + `cta-form` |
| F3 | **평점 요약 + 대표 후기 1건** | "4.9/5 · 290만 리뷰" 배지 2개, 카테고리 탭, 긴 후기 1건 | 서비스 | [Upwork](https://mobbin.com/sites/sections/b8fb5a50-824d-40bb-af62-003a7df79cee) | △ `review`(rating 포함) + 평점 요약 ✗ |
| F4 | **인물 사진 + 인용 2×2** | 큰 얼굴 사진 옆 인용문 | 서비스 | [Fiverr](https://mobbin.com/sites/sections/9896853e-4f80-4b3c-9922-822dc0a1d79f) | △ `review` grid (인물 사진 ✗, 실사 정책) |
| F5 | **핵심 숫자 띠(3–5개)** | 큰 숫자 + 설명, 컬러 배경 | 공통 | [Employment Hero](https://mobbin.com/sites/sections/3ca84297-a513-46e4-a14a-d7170df4a1ff), [Kajabi](https://mobbin.com/sites/sections/e3041a95-7fa0-41ce-b0dd-be91495d13c3), [Dropbox](https://mobbin.com/sites/sections/cd36202f-4002-4cd9-9b23-4e0d3b82441d) | ✗ 통계 띠 — 확장 후보(`stats` 프리셋). 임시: `usp` 밀도 그리드(제목=숫자) |
| F6 | **숫자 세로 스택(대형)** | 1 Million+ / 500K+ … 좌 숫자, 우 설명+링크 | 공통 | [Glide](https://mobbin.com/sites/sections/979fe5b7-85d8-450e-8b61-5534ff3f1f97) | ✗ (F5 와 동일 확장 후보) |
| F7 | **언론/파트너 로고 바** | 히어로 아래 로고 6개 한 줄 | 뱅킹 | [Current](https://mobbin.com/sites/sections/64abb0b8-fe84-4318-b403-5b63fc9ccb86) | ✗ 로고 바 — 확장 후보 |

## G. FAQ

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| G1 | **1열 아코디언 + "더 궁금하면" 카드** | 질문 행 + 펼침, 하단 문의 CTA 카드 | 서비스 | [Whop](https://mobbin.com/sites/sections/f04d4ea8-5056-49fa-b7e0-4a392b881310) | ✓ `faq` (+ sticky CTA 가 문의 역할) |
| G2 | **좌 타이틀 / 우 아코디언(split)** | 2열, 밑줄 구분 | 공통 | [Figma](https://mobbin.com/sites/sections/f5693894-cfc9-46b9-b726-3078be84ee6c) | △ `faq` (split titleLayout 시 타이틀 좌측, 리스트는 1열) |
| G3 | **2열 아코디언 + 하단 CTA** | 질문 카드 2열, 아래 버튼 | 서비스 | [Fiverr](https://mobbin.com/sites/sections/46da2935-11c8-4b91-8135-430340a46435) | △ `faq` 1열 |

## H. 블로그 / 콘텐츠

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| H1 | **아티클 카드 그리드(썸네일 + 카테고리 + 제목)** | 2+3 혼합 또는 3열, 카테고리 라벨, 작성자 아바타 | 블로그 | [Linear](https://mobbin.com/sites/sections/8f66f05e-fefb-42aa-9e46-cfda664d0af1), [Beside](https://mobbin.com/sites/sections/05aaed53-7701-4c04-b0a7-df9929cab889) | △ `cross-sell` listcard(썸네일 → 에셋 40, 사진 ✗) |
| H2 | **썸네일 좌 + 제목·요약·날짜 우 리스트** | 2열 리스트, 날짜 태그 | 블로그 | [Basedash](https://mobbin.com/sites/sections/3af03128-e096-4ddb-b54e-d518cd7fecb3) | △ `cross-sell` listcard |
| H3 | **일러스트 카드 2열 + "Read this story →"** | 좌 일러스트, 우 제목+링크 | 블로그 | [Deel](https://mobbin.com/sites/sections/08503e79-30b4-442e-85d7-df8b7e01a784) | ✓ `cross-sell` listcard(3D 에셋) |
| H4 | **뉴스 한 줄 리스트(날짜 · 제목 · 링크)** | 표 느낌의 텍스트 행 | 블로그 | [Beside](https://mobbin.com/sites/sections/05aaed53-7701-4c04-b0a7-df9929cab889) | ✓ `usp` linkcard |
| H5 | **에디터 픽 피처드 블록** | 섹션 라벨 → 큰 제목 → 좌 텍스트 / 우 이미지 | 블로그 | [Gamma](https://mobbin.com/sites/sections/3d8f9320-5f32-4e99-ba6c-1405dab79ec7) | △ `mockup`(이미지 자리) 또는 `hero` split |

## I. 하단 CTA / 앱 다운로드 / 푸터

| # | 패턴 | 구조 | 타입 | 레퍼런스 | 빌더 |
|---|---|---|---|---|---|
| I1 | **다운로드 배너(라운드 컨테이너 + 스토어 배지)** | 컬러 박스, 제목·한 줄, App Store/Google Play | 공통 | [WhatsApp](https://mobbin.com/sites/sections/6542065f-7429-4fdc-ad8e-33010577f8f2) | ✗ 스토어 배지 — 확장 후보(`app-download` 프리셋). 임시: `sticky-cta` |
| I2 | **다운로드 수 + 배지 + 사진 레일** | "5M downloads" 타이틀, 배지, 아래 사진 캐로셀 | 공통 | [Calendly](https://mobbin.com/sites/sections/f3953a76-9efc-4f28-b7c5-6cd127983311) | ✗ |
| I3 | **QR 코드 다운로드** | 타이틀 + QR | 공통 | [DICE](https://mobbin.com/sites/sections/f3231b90-c895-47aa-855f-597c52ecfa09) | ✗ (데스크톱 전용 패턴) |
| I4 | **푸터 + 뉴스레터/앱 QR** | 상단 2열(뉴스레터·앱) + 링크 열 6개 | 커머스 | [Selfridges](https://mobbin.com/sites/sections/089a3e70-4e13-478f-91ff-089aa67468bd) | △ `footer` 고정(뉴스레터 ✗) |

## 패턴 → 프리셋 빠른 매핑 (compose 단계용)

| 기획 의도 | 1순위 패턴 | 프리셋 |
|---|---|---|
| 서비스 한 줄 + 앱 화면 | A1 | `hero` center + `mockup` |
| 설명 많은 신청형 | A2 / A3 | `hero` split (+ `usp` pillcard) |
| 혜택·조건 3–5개 | B4 / B1 | `usp` pillcard / 밀도 그리드 |
| 기능 설명(화면 포함) | C3 | `mockup` ×N |
| 어떻게 쓰나 | D1 / D3 | `process` |
| 타사 비교 / 요금 조건 | E1 / E2 | `table` tablecard / kvcard |
| 후기 | F1 | `review` |
| 반복 질문 | G1 | `faq` |
| 관련 콘텐츠·서비스 | H3 / B5 | `cross-sell` listcard |

## 카탈로그 확장 후보 (빈도순)

1. **통계 띠(`stats`)** — F5·F6: 큰 숫자 3–5개 + 설명. 뱅킹·서비스·블로그 전부에서 등장. 가장 먼저 추가할 가치.
2. **앱 다운로드 배너(`app-download`)** — I1·I2: 스토어 배지 2개 + 제목. 앱 전환 LP 필수.
3. **로고 바(`logos`)** — F7: 언론·파트너 로고 한 줄.
4. **벤토 그리드** — B3: 카드 크기 혼합.
5. **데스크톱 목업 변형** — C2: `mockup` 에 web 프레임(Loom 에 web-1366 캡처가 이미 많음).
6. **지그재그 기능 블록** — C3: `mockup` 의 좌/우 교차 배치 옵션.
