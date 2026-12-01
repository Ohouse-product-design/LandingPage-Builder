/**
 * lp-spec (LLM 이 쓰는 간결한 기획 스펙) → LandingPageDoc (빌더 표준 직렬화).
 *
 * 패턴 일관성은 여기서 강제된다:
 *  - 섹션별 card usage / cardType / layout / 배경은 PRESET_RULES 로 고정 (스펙에서 임의 지정 불가, 허용된 변형만)
 *  - header / hero / sticky-cta / footer 는 자동 보정 (누락 시 추가, 순서 고정)
 *  - 에셋은 ODS 카탈로그 id 로만 해석 (query → 검색, 실패 시 생성형 슬롯으로 표시)
 */
import path from "node:path";
import { findAsset, searchAssets, suggestOdsIcons, objectKey, assetStyle, styleForRole, TINT_NAMES, TINT_PALETTES } from "./assets.mjs";
import { breakLines, textWidthPx, SLOT_METRICS } from "./linebreak.mjs";
import { findScreen, searchScreens, resolveMockupShots, MOCKUP_ENVS } from "./screens.mjs";

export const TITLE_LAYOUTS = ["center", "split"];

const GRID = (m, t, d, gap = 16) => ({ type: "grid", settings: { columns: { mobile: m, tablet: t, desktop: d }, gap } });
/** 홀수 개 카드 가로 배치 — 한 줄로 두고 컨테이너를 넘치면 가로 스크롤(캐로셀 인터랙션). 자동 스크롤 없음 */
const ROW = (usage, dense = false) => ({ type: "carousel", settings: { cardWidth: usage === "listcard" ? { mobile: 300, tablet: 320, desktop: 360 } : dense ? { mobile: 168, tablet: 200, desktop: 220 } : { mobile: 280, tablet: 300, desktop: 300 }, gap: 8, autoScroll: false, loop: false, showArrows: false, showDots: false, row: true, ...(dense ? { dense: true } : {}) } });
const CAROUSEL = { type: "carousel", settings: { cardWidth: { mobile: 280, tablet: 320, desktop: 360 }, gap: 16, autoScroll: true, autoScrollDurationMs: 30000, loop: true, showArrows: false, showDots: false } };
const LIST = { type: "list", settings: { gap: 16, align: "start" } };

/** 섹션 프리셋 → 허용 패턴. 기본값은 seed.ts(디자이너 승인 캐노니컬)와 동일 */
export const PRESET_RULES = {
  // 풀배경(bgfullimg) 카드는 2026-10 규칙으로 제외 — 에셋 사용 타입(leading-asset, 에셋 40 고정)으로 일괄 적용
  usp: { usage: "imgcard", allowedUsages: ["imgcard", "pillcard", "stepcard", "linkcard"], cardTypes: ["leading-asset"], defaultCardType: "leading-asset", layouts: { grid: (n) => GRID(1, 2, n >= 4 ? 4 : n), carousel: () => CAROUSEL }, defaultLayout: "grid", count: [2, 6], recommended: 4 },
  // 프로세스는 넘버링 leading 컴포넌트로만 구성 (에셋 없음, 2026-10 규칙). grid=카드형(leading-asset+번호) / list=세로 단계(stepcard+번호)
  process: { usage: "imgcard", allowedUsages: ["imgcard", "stepcard"], cardTypes: ["leading-asset"], defaultCardType: "leading-asset", numbered: true, layouts: { grid: (n) => GRID(1, 2, n >= 4 ? 4 : n), carousel: () => CAROUSEL }, defaultLayout: "grid", count: [3, 5], recommended: 4 },
  review: { usage: "reviewcard", allowedUsages: ["reviewcard"], layouts: { carousel: () => CAROUSEL, grid: () => GRID(1, 2, 4) }, defaultLayout: "carousel", count: [3, 8], recommended: 4 },
  "cross-sell": { usage: "listcard", allowedUsages: ["listcard", "linkcard"], layouts: { list: () => LIST, grid: () => GRID(1, 2, 2) }, defaultLayout: "list", count: [2, 4], recommended: 3 },
  table: { usage: "tablecard", allowedUsages: ["tablecard", "kvcard"], layouts: { grid: (n) => GRID(1, n >= 2 ? 2 : 1, n >= 2 ? 2 : 1, 2) }, defaultLayout: "grid", count: [1, 2], recommended: 2 },
  faq: { usage: "faqcard", allowedUsages: ["faqcard"], layouts: { list: () => LIST }, defaultLayout: "list", count: [4, 10], recommended: 4 },
};
/** 변형별 고정 레이아웃·개수 (기본 usage 가 아닐 때 PRESET_RULES 대신 적용) */
export const USAGE_RULES = {
  linkcard: { layouts: { grid: (n) => GRID(1, 2, Math.min(3, n)), list: () => LIST }, defaultLayout: "grid", count: [2, 4], rows: [2, 5] },
  pillcard: { layouts: { list: () => LIST }, defaultLayout: "list", count: [2, 5] },
  kvcard: { layouts: { list: () => LIST }, defaultLayout: "list", count: [1, 1], rows: [3, 8] },
  stepcard: { layouts: { list: () => LIST }, defaultLayout: "list", count: [2, 5] },
};

const UNIT_RE = /(%|원|개월|일|년|시간|분|건|회|kg|km|㎡|평|명|만|천|배|p)$/;
const splitKv = (r) => {
  if (r && typeof r === "object") return { label: r.label, value: r.value, highlight: !!r.highlight };
  const m = String(r).match(/^(.+?)\s*[:：|]\s*(.+)$/);
  return m ? { label: m[1].trim(), value: m[2].trim() } : null;
};

/**
 * 카드 변형 자동 채택 — 기획 맥락의 "형태 신호"로 결정적으로 고른다 (같은 기획 → 같은 카드).
 * 스펙 `card` 로 명시하면 허용 목록 안에서 우선. 반환: { usage, reason }
 */
export function chooseCardUsage(preset, s) {
  const rule = PRESET_RULES[preset];
  const items = s.items || [];
  if (s.card) {
    if (rule.allowedUsages.includes(s.card)) return { usage: s.card, reason: `스펙 지정 card: ${s.card}` };
    return { usage: rule.usage, reason: `card '${s.card}' 는 ${preset} 에서 허용되지 않아 기본 ${rule.usage} 사용 (허용: ${rule.allowedUsages.join(", ")})`, warn: true };
  }
  const n = items.length;
  const hasLinks = n > 0 && items.every((it) => Array.isArray(it.links) && it.links.length);
  if (hasLinks && rule.allowedUsages.includes("linkcard")) return { usage: "linkcard", reason: `아이템 ${n}개 모두 links[] 보유 → 링크 묶음` };

  if (preset === "table" && n === 1 && rule.allowedUsages.includes("kvcard")) {
    const rows = (items[0].rows || []).map(splitKv);
    if (rows.length && rows.every(Boolean) && rows.filter((r) => UNIT_RE.test(r.value)).length >= Math.ceil(rows.length / 2))
      return { usage: "kvcard", reason: `단일 카드 + '라벨: 값' ${rows.length}행, 값에 단위(%·원·개월…) → 조건 표` };
  }
  // 텍스트가 짧으면 리스트보다 카드 그리드(모바일 2열)로 시각 밀도 확보 — 모바일 2열 카드 안폭(127px)에 제목 1줄·설명 2줄이 들어갈 때
  if (preset === "usp" && n >= 3 && items.every((it) => it.title && !it.tag && !it.links && textWidthPx(String(it.title), 20) <= DENSE.titleMaxPx && (!it.body || textWidthPx(String(it.body), 15) <= DENSE.bodyMaxPx))) {
    return { usage: "imgcard", reason: `텍스트가 짧아(제목 ≤${DENSE.titleMaxPx}px·설명 ≤2줄) 카드 그리드로 밀도 확보`, dense: true };
  }
  if (preset === "usp" && n >= 2 && rule.allowedUsages.includes("pillcard")) {
    // 2026-10: usp·조건 설명 섹션의 기본은 리스트 타입 카드 — 제목 ≤14자(+ 서브타이틀 ≤24자) + 아이콘이면 채택
    const fits = items.every((it) => it.title && [...String(it.title)].length <= 14 && (!it.body || [...String(it.body)].length <= 24));
    const iconed = items.every((it) => it.asset || it.icon);
    const withSub = items.filter((it) => it.body).length;
    const tagged = items.some((it) => it.tag);
    if (fits && iconed) return { usage: "pillcard", reason: (withSub ? `≤14자 제목 + 서브타이틀 ≤24자 + 아이콘 ${n}개 → 리스트 타입(서브타이틀)` : `≤14자 제목 + 아이콘 ${n}개 → 리스트 타입(타이틀만)`) + (tagged ? " · tag 는 리스트 타입에 없어 무시" : "") };
  }
  if (rule.allowedUsages.includes("stepcard")) {
    const subtexts = items.filter((it) => it.body).length;
    const bigMedia = items.some((it) => it.asset && (typeof it.asset === "object" ? it.asset.file || it.asset.query?.includes("3D") : false));
    const iconOnly = items.every((it) => it.icon && !it.asset);
    if (preset === "process" && (n >= 5 || s.layout === "list" || items.some((it) => it.body && [...String(it.body)].length > 24))) return { usage: "stepcard", reason: n >= 5 ? `단계 ${n}개(≥5) → 세로 단계(넘버링)` : s.layout === "list" ? `layout: list 요청 → 세로 단계(넘버링)` : `보조 문장이 길어 세로 단계(넘버링)` };
    if (preset === "usp" && iconOnly && subtexts >= 1 && n <= 5 && !bigMedia) return { usage: "stepcard", reason: `아이콘 + 보조 문장 있는 안내 ${n}개 → 세로 단계` };
  }
  return { usage: rule.usage, reason: `기본 ${rule.usage}` };
}
/** pillcard 배경 톤 — 케이스 나열이면 베리언츠 순환, 그 외 gray */
const PILL_VARIANTS = ["mint", "pink", "yellow", "sky", "gray"];
export function choosePillTone(s) {
  // 2026-10: 리스트 타입 배경은 회색 일괄. 베리언츠는 스펙에서 명시적으로 tone:"cases" 를 줄 때만
  if (s.tone === "cases") return { cases: true, reason: "스펙 tone: cases (명시 지정)" };
  return { cases: false, reason: "회색 일괄(기본)" };
}
export const CONTENT_PRESETS = Object.keys(PRESET_RULES);
export const ALL_PRESETS = ["header", "hero", ...CONTENT_PRESETS, "mockup", "cta-form", "sticky-cta", "footer"];

const ALL = { mobile: true, tablet: true, desktop: true };
const text = (t) => (t === undefined || t === null || t === "" ? undefined : { kind: "text", text: String(t) });

/** 스펙의 asset 표기 → AssetRef + 해석 기록 */
function resolveAsset(spec, { role, alt, used, log, where, tint }) {
  if (!spec) return undefined;
  const s = typeof spec === "string" ? (spec.startsWith("Asset") ? { id: spec } : { query: spec }) : spec;
  const a = { alt: s.alt || alt || "", type: "image", ...(tint ? { tint } : {}) };
  if (s.file || s.url || s.prompt) {
    // 에셋은 ODS 카탈로그(Storybook 정의)에 있는 것만. 파일·URL·생성형 프롬프트는 예외 없이 차단 (2026-12 규칙 — allowGeneratedAssets 플래그 폐지)
    log.push({ where, source: "placeholder", level: "error", note: `카탈로그 외 에셋(${s.file ? `file '${path.basename(s.file)}'` : s.url ? "url" : "생성형 prompt"})은 쓸 수 없음 → 플레이스홀더. \`lp assets "키워드"\` 로 ODS 에셋을 찾아 id|query 로 지정하거나 #des_graphic_요청 으로 제작 요청`, query: s.prompt || s.query });
    return null;
  }
  if (s.id) {
    const hit = findAsset(s.id);
    const want = styleForRole(role, { photoAsked: /사진|실사|photo/i.test(`${s.query || ""} ${s.alt || ""}`) });
    if (hit && assetStyle(hit) !== want) {
      // 같은 섹션(=같은 역할) 안에서는 한 스타일만 — 지정 id 가 역할 스타일과 다르면 비우고 피드백
      log.push({ where, source: "placeholder", level: "warn", id: hit.id, note: `지정 에셋 스타일(${assetStyle(hit)})이 이 슬롯 스타일(${want})과 달라 비움 — 같은 섹션은 ${want} 만 사용. ${want === "flat" ? "숏컷(Small SVG)" : want === "3d" ? "3D 일러스트" : "실사"} 에셋으로 교체` });
      return null;
    }
    if (hit) {
      used.add(hit.id);
      log.push({ where, source: "ods", id: hit.id });
      return { ...a, assetId: hit.id, type: hit.kind === "svg" ? "svg" : "image" };
    }
    log.push({ where, source: "missing", id: s.id, level: "warn", note: "카탈로그에 없는 assetId" });
  }
  if (s.query) {
    const [best, ...rest] = searchAssets(s.query, { role, exclude: [...used].map(objectKey), palette: tint ? TINT_PALETTES[tint].ods : PALETTE.value });
    if (best && best.score >= 3) {
      used.add(best.id);
      log.push({ where, source: "ods-search", query: s.query, id: best.id, score: best.score, alternatives: rest.slice(0, 3).map((r) => r.id) });
      return { ...a, assetId: best.id, type: best.kind === "svg" ? "svg" : "image" };
    }
    const isIcon = /^icon/.test(role);
    const odsIcons = isIcon ? suggestOdsIcons(s.query) : [];
    log.push({ where, source: "placeholder", query: s.query, level: "warn", note: isIcon
      ? `ODS Asset(Small SVG) 에 '${s.query}' 에 맞는 아이콘 없음 → 플레이스홀더. ${odsIcons.length ? `ODS 아이콘 후보: ${odsIcons.join(", ")} (@bucketplace/icons — 디자이너 확인 후 Asset 등록 또는 아이콘 지정)` : "ODS 아이콘(@bucketplace/icons)에도 유사 후보 없음 — 디자이너에게 아이콘 제작 요청"}`
      : "카탈로그(Storybook 정의 ODS 에셋)에 맥락에 맞는 에셋 없음 → 플레이스홀더로 비움. 디자이너에게 에셋 요청",
      candidates: [best, ...rest].filter(Boolean).slice(0, 3).map((r) => `${r.id}(${r.score})`), ...(odsIcons.length ? { odsIcons } : {}) });
  }
  return null; // 슬롯을 비워 컴포넌트의 placeholder 가 보이게 (임의 에셋 대체 금지)
}

const PALETTE = { value: "GenuineBlue" };
/** 짧은 텍스트 → 밀도 카드 판정: 모바일 2열 카드(167px) − 패딩 40 = 127px */
const DENSE = { titleMaxPx: 127, bodyMaxPx: 127 * 2 };
/** 표 2열 판정 — 모바일(360 사용폭) 2열 셀 폭 176 − 행 패딩 40 = 136px 안에 행 텍스트 1줄, 타이틀 바 17px */
const TABLE_COMPACT = { rowFontPx: 16, rowMaxPx: 136, titleFontPx: 17, titleMaxPx: 150 };
/** 섹션·히어로 `background` 는 색/그라데이션만 — 이미지(url)·외부 리소스는 ODS 에셋 규칙 밖이라 버린다 */
export function sanitizeBackground(bg, where, log) {
  if (!bg) return undefined;
  const v = String(bg).trim();
  if (/url\s*\(|image-set|<|data:|https?:/i.test(v)) { log.push({ where: `${where}.background`, source: "placeholder", level: "error", note: "background 에 이미지·URL 불가 — hex 색 또는 gradient 만. 비주얼은 ODS 에셋 슬롯(asset)으로" }); return undefined; }
  if (!/^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|(linear|radial|conic)-gradient\()/i.test(v)) { log.push({ where: `${where}.background`, source: "placeholder", level: "error", note: `background '${v.slice(0, 40)}' 형식 불가 — hex 색 또는 gradient 만` }); return undefined; }
  return v;
}
export function compileSpec(spec) {
  PALETTE.value = spec.assetPalette ?? "GenuineBlue";
  const pageTint = TINT_NAMES.includes(spec.assetPalette) ? spec.assetPalette : (Object.entries(TINT_PALETTES).find(([, v]) => v.ods === PALETTE.value)?.[0] || "blue");
  // 타이틀 레이아웃: 페이지에 하나만. 섹션별 지정은 무시하고 notes 로 알린다 (validate 가 error 처리)
  const titleLayout = TITLE_LAYOUTS.includes(spec.titleLayout) ? spec.titleLayout : "split";
  const breaks = []; // 자동 줄바꿈 기록 → 리포트
  const cardChoices = []; // 카드 변형 채택 근거 → 리포트
  const autoBreak = (where, text, metric, opts = {}) => {
    if (!text || spec.autoLineBreak === false) return text;
    const m = metric.mobile;
    const r = breakLines(text, { maxWidthPx: m.w, fontPx: m.f, maxLines: metric.maxLines, ...opts });
    if (r.changed) breaks.push({ where, from: text, to: r.text });
    if (r.overflow) breaks.push({ where, from: text, to: r.text, overflow: true, maxLinePx: Math.round(r.maxLinePx), limitPx: m.w });
    return r.text;
  };
  const used = new Set();
  const assetLog = [];
  const notes = [];
  const meta = spec.meta || {};
  const cta = spec.cta || {};
  const ctaLabel = cta.label || "신청하기";
  let n = 0;
  const sid = (p) => `sec-${p}-${++n}`;
  const out = [];

  const input = (spec.sections || []).map((x, i) => ({ ...x, __i: i }));
  const where = {};
  const has = (p) => input.some((s) => s.preset === p);
  if (!has("header")) input.unshift({ preset: "header" });
  if (!has("hero")) { input.splice(1, 0, { preset: "hero", title: meta.title || "메인 카피" }); notes.push("hero 누락 → 자동 추가"); }
  if (!has("sticky-cta") && spec.stickyCta !== false) input.push({ preset: "sticky-cta" });
  if (!has("footer")) input.push({ preset: "footer" });
  // 고정 섹션 순서 강제: header, hero 맨 위 / sticky-cta, footer 맨 아래
  const order = (p) => (p === "header" ? 0 : p === "hero" ? 1 : p === "sticky-cta" ? 8 : p === "footer" ? 9 : 5);
  input.sort((a, b) => order(a.preset) - order(b.preset));

  for (const s of input) {
    const p = s.preset;
    if (!ALL_PRESETS.includes(p)) { notes.push(`알 수 없는 preset '${p}' 무시 — 허용: ${ALL_PRESETS.join(", ")}`); continue; }
    const id = s.id || sid(p);
    where[id] = s.__i === undefined ? `auto(${p})` : `sections[${s.__i}](${p})`;
    const base = { id, preset: p, name: s.name || s.title?.replace(/\n/g, " ") || p, locked: ["header", "hero", "sticky-cta", "footer"].includes(p), slots: {}, assets: [], visibility: { ...ALL, ...(s.visibility || {}) } };
    if (s.titleLayout && s.titleLayout !== titleLayout) notes.push(`${where[id]}: 섹션별 titleLayout('${s.titleLayout}') 은 허용되지 않음 — 페이지 값 '${titleLayout}' 으로 통일`);
    const TL = { titleLayout };

    if (p === "header") { out.push({ ...base, props: { ...TL, logoText: meta.brand || "오늘의집" } }); continue; }
    if (p === "footer") { out.push({ ...base, props: { ...TL, copyright: s.copyright || "© 2026 BUCKETPLACE Co., Ltd." } }); continue; }
    if (p === "sticky-cta") {
      out.push({ ...base, props: { ...TL, label: s.label || ctaLabel, href: s.href || cta.href || "#" }, visibility: { mobile: true, tablet: true, desktop: true, ...(s.visibility || {}) } }); // PC 도 노출 (max-width 480 중앙)
      continue;
    }
    if (p === "hero") {
      const asset = resolveAsset(s.asset, { role: "media", alt: s.title, used, log: assetLog, where: `${id}.background`, tint: TINT_NAMES.includes(s.palette) ? s.palette : pageTint });
      const heroTitle = autoBreak(`${where[id]}.title`, s.title || "", { ...SLOT_METRICS.heroTitle[titleLayout], maxLines: SLOT_METRICS.heroTitle.maxLines }, { preferTwoLinesFrom: 12 });
      // 강조 배경: 히어로 섹션 배경은 ODS 팔레트 제한 없이 자유(색/그라데이션). 컴포넌트는 그대로. 어두우면 텍스트만 흰 계열
      const heroBg = sanitizeBackground(s.background, id, assetLog);
      const bgProps = heroBg ? { background: heroBg, ...(s.backgroundTone ? { backgroundTone: s.backgroundTone } : {}) } : {};
      if (heroBg) notes.push(`${id}: 강조 배경 적용 (${heroBg}) — 컴포넌트 토큰은 ODS 유지`);
      out.push({ ...base, props: { ...TL, ...bgProps, eyebrow: s.eyebrow || "", title: heroTitle, subtitle: s.subtitle || "", primaryCtaLabel: s.cta || ctaLabel, secondaryCtaLabel: s.secondaryCta || "" }, assets: asset ? [{ slotName: "background", asset }] : [] });
      continue;
    }
    if (p === "mockup") {
      // 목업 섹션(2026-12 규칙): 화면 id 는 스크린 디렉토리 인덱스(query 검색 | id 지정)로 찾고, 이미지는 **Loom 캡처만**
      //   mobile = web-375 / desktop = web-1024. 둘 중 없는 쪽은 '화면 미정' placeholder + warn. screen.files {mobile,desktop} 로 Loom 캡처 경로 직접 지정 가능
      const sc = typeof s.screen === "string" ? { query: s.screen } : (s.screen || {});
      let hit = null, screenId = sc.id || null;
      if (sc.id) { hit = findScreen(sc.id); if (!hit) assetLog.push({ where: `${id}.screen`, source: "screen-id", id: sc.id, level: "info", note: "스크린 디렉토리 인덱스에 없는 id — Loom 캡처 파일명(slug) 기준으로 탐색" }); }
      else if (sc.query) {
        const [best, ...rest] = searchScreens(sc.query, { limit: 4 });
        if (best && best.score >= 4) { hit = best; screenId = best.id; assetLog.push({ where: `${id}.screen`, source: "screen-search", query: sc.query, id: best.id, score: best.score, alternatives: rest.map((r) => r.id) }); }
        else assetLog.push({ where: `${id}.screen`, source: "placeholder", level: "warn", query: sc.query, note: "스크린 디렉토리에 맥락에 맞는 화면 없음 → 화면 미정. `lp screens \"키워드\"` 로 찾아 id 지정", candidates: [best, ...rest].filter(Boolean).map((r) => `${r.id}(${r.score})`) });
      } else if (!sc.files) assetLog.push({ where: `${id}.screen`, source: "placeholder", level: "warn", note: "목업 섹션에 screen(query|id|files) 없음 → 화면 미정" });
      if (sc.file) assetLog.push({ where: `${id}.screen.file`, source: "placeholder", level: "error", note: "screen.file 은 폐지 — screen.files: { mobile: <web-375 캡처>, desktop: <web-1024 캡처> } 로 지정(Loom .loom/shots 경로만)" });
      const shots = resolveMockupShots(screenId, { files: sc.files || {} });
      const assets = [];
      for (const [vp, r] of Object.entries(shots)) {
        const slot = vp === "mobile" ? "screen" : "screenDesktop";
        if (r.file) { assets.push({ slotName: slot, asset: { alt: sc.alt || hit?.title || screenId || "서비스 화면", type: "image", url: `screen:${vp}`, screenFile: r.file, screenId, screenViewport: vp, screenSource: r.source } }); assetLog.push({ where: `${id}.${slot}`, source: "loom", file: r.file, env: MOCKUP_ENVS[vp], id: screenId }); }
        else assetLog.push({ where: `${id}.${slot}`, source: "placeholder", level: "warn", id: screenId || undefined, note: `${vp === "mobile" ? "모바일(web-375)" : "PC(web-1024)"} 목업 화면 미정 — ${r.reason}` });
      }
      out.push({ ...base, props: { ...TL, sectionTitle: autoBreak(`${where[id]}.title`, s.title || "", { mobile: { w: 375 - 32, f: 24 }, desktop: { w: 720 - 32, f: 30 }, maxLines: 2 }, { preferTwoLinesFrom: 12 }), sectionSubtitle: s.body || s.subtitle || "" }, assets });
      continue;
    }
    if (p === "cta-form") {
      const fields = (s.fields || [{ label: "이름", placeholder: "이름을 입력해 주세요" }, { label: "연락처", placeholder: "010-0000-0000", type: "tel" }]).map((f, i) => ({ id: `${id}-f${i + 1}`, preset: "form-field", props: { label: f.label, placeholder: f.placeholder || "", fieldType: f.type || "text", required: f.required !== false }, assets: [] }));
      out.push({ ...base, props: { ...TL, sectionTitle: autoBreak(`${where[id]}.title`, s.title || "", SLOT_METRICS.sectionTitle, { preferTwoLinesFrom: 12 }), sectionSubtitle: s.subtitle || "", submitLabel: s.submit || ctaLabel, consentText: s.consent || "" }, slots: { fields } });
      continue;
    }

    // ── 본문 카드 섹션 ──
    const preset = PRESET_RULES[p];
    const items = s.items || [];
    const pick = chooseCardUsage(p, s);
    cardChoices.push({ where: where[id], preset: p, usage: pick.usage, reason: pick.reason, warn: !!pick.warn });
    // 선택된 usage 가 기본이 아니면 USAGE_RULES 의 레이아웃·개수 규칙으로 교체 (usage 필드만 덮어씀)
    const rule = pick.usage === preset.usage ? preset : { ...preset, usage: pick.usage, cardTypes: undefined, ...USAGE_RULES[pick.usage] };
    const layoutKey = rule.layouts[s.layout] ? s.layout : rule.defaultLayout;
    if (s.layout && !rule.layouts[s.layout]) notes.push(`${id}: layout '${s.layout}' 는 ${rule.usage} 에서 허용되지 않아 '${rule.defaultLayout}' 로 보정`);
    let cardType = rule.cardTypes ? (rule.cardTypes.includes(s.cardType) ? s.cardType : rule.defaultCardType) : undefined;
    if (s.cardType && rule.cardTypes && !rule.cardTypes.includes(s.cardType)) notes.push(s.cardType === "bgfullimg" ? `${id}: 풀배경 카드(bgfullimg)는 사용하지 않음 (2026-10) → ${cardType} 으로 일괄 적용` : `${id}: cardType '${s.cardType}' 보정 → ${cardType}`);

    const secWhere = where[id];
    // 같은 섹션 아이콘 팔레트 틴트: 섹션 palette > 페이지 assetPalette(ODS 명 → 계열) > blue
    const secTint = TINT_NAMES.includes(s.palette) ? s.palette : pageTint;
    if (s.palette && !TINT_NAMES.includes(s.palette)) notes.push(`${secWhere}: palette '${s.palette}' 는 ${TINT_NAMES.join(" | ")} 중 하나여야 함 → ${pageTint}`);
    // 리스트 타입 카드 배경: 조건·단순 나열 = gray 일괄 / 다양한 케이스 표시 = 베리언츠 (spec tone 우선, 없으면 제목·서브타이틀 신호)
    const pillTone = rule.usage === "pillcard" ? choosePillTone(s) : null;
    if (pillTone?.cases) notes.push(`${secWhere}: 리스트 타입 배경 베리언츠(mint·pink·yellow·sky) — ${pillTone.reason}`);
    const cells = items.map((it, i) => {
      const where = `${id}.items[${i}]`;
      const c = { id: `${id}-c${i + 1}`, slots: {} };
      if (rule.usage === "imgcard") {
        Object.assign(c.slots, { tag: text(it.tag), stepNumber: text(it.step ?? (p === "process" ? String(i + 1).padStart(2, "0") : undefined)), title: text(it.title), body: text(it.body) });
        if (p === "process") {
          if ((it.asset || it.icon) && i === 0) notes.push(`${secWhere}: 프로세스는 넘버링 leading 으로만 구성 — 아이템의 asset/icon 은 무시됨`);
        } else {
          const m = resolveAsset(it.asset || it.icon, { role: "media", alt: it.title, used, log: assetLog, where, tint: secTint });
          if (m) c.slots.media = { kind: "asset", asset: m };
        }
      } else if (rule.usage === "reviewcard") {
        const metaItems = [...(it.meta || []), it.author].filter(Boolean);
        Object.assign(c.slots, { rating: { kind: "rating", value: Math.max(1, Math.min(5, Number(it.rating ?? 5))), max: 5 }, title: text(it.title), body: text(it.body), meta: metaItems.length ? { kind: "meta", items: metaItems } : undefined });
      } else if (rule.usage === "listcard") {
        Object.assign(c.slots, { title: text(it.title), body: text(it.body) });
        // 리스트 leading icon 은 24 이하 → 아이콘(숏컷 SVG) 역할로 검색 (24 초과 슬롯만 3D 에셋)
        const ic = resolveAsset(it.asset || it.icon, { role: "icon-small", alt: it.title, used, log: assetLog, where, tint: secTint });
        if (ic) c.slots.icon = { kind: "asset", asset: ic };
        if (it.href || it.ctaLabel) c.slots.cta = { kind: "cta", label: it.ctaLabel || "보러가기", url: it.href || "#" };
      } else if (rule.usage === "tablecard") {
        Object.assign(c.slots, { title: text(it.title), meta: { kind: "meta", items: it.rows || [] } });
        c.theme = ["grey", "blue", "green"].includes(it.theme) ? it.theme : i === items.length - 1 && items.length > 1 ? "blue" : "grey";
      } else if (rule.usage === "faqcard") {
        Object.assign(c.slots, { title: text(it.q ?? it.title), body: text(it.a ?? it.body) });
      } else if (rule.usage === "linkcard") {
        Object.assign(c.slots, { title: text(it.title), links: { kind: "links", items: (it.links || []).map((l) => (typeof l === "string" ? { label: l } : { label: l.label, url: l.url, actions: l.actions })) } });
        if (it.href || it.moreHref) c.slots.cta = { kind: "cta", label: it.moreLabel || "더보기", url: it.moreHref || it.href };
      } else if (rule.usage === "pillcard") {
        Object.assign(c.slots, { title: text(it.title), body: text(it.body) });
        c.theme = pillTone.cases ? PILL_VARIANTS[i % PILL_VARIANTS.length] : "gray";
        const ic = resolveAsset(it.asset || it.icon, { role: "icon-small", alt: it.title, used, log: assetLog, where, tint: secTint });
        if (ic) c.slots.icon = { kind: "asset", asset: ic };
      } else if (rule.usage === "kvcard") {
        Object.assign(c.slots, { title: text(it.title), rows: { kind: "rows", items: (it.rows || []).map(splitKv).filter(Boolean) } });
        if (it.rail === false || s.rail === false) c.theme = "grey"; // 레일 끔
      } else if (rule.usage === "stepcard") {
        Object.assign(c.slots, { stepNumber: text(it.step ?? String(i + 1)), title: text(it.title), body: text(it.body) });
        if (p === "process") {
          if ((it.asset || it.icon) && i === 0) notes.push(`${secWhere}: 프로세스는 넘버링 leading 으로만 구성 — 아이템의 asset/icon 은 무시됨`);
        } else {
          const ic = resolveAsset(it.icon || it.asset, { role: "icon-small", alt: it.title, used, log: assetLog, where, tint: secTint });
          if (ic) c.slots.icon = { kind: "asset", asset: ic };
        }
      }
      for (const k of Object.keys(c.slots)) if (c.slots[k] === undefined) delete c.slots[k];
      return c;
    });

    const card = { id: `${id}-card`, preset: "card", props: { usage: rule.usage, layout: rule.layouts[layoutKey](cells.length), cells, cardType }, assets: [] };
    // 밀도 그리드(짧은 텍스트 카드): 모바일도 2열
    if (pick.dense && card.props.layout.type === "grid") { card.props.layout.settings.columns.mobile = 2; card.props.layout.settings.dense = true; }
    // 2×n 그리드에서 홀수 개라 열이 안 맞으면 → 한 줄 가로 배치, 컨테이너를 넘치면 가로 스크롤(캐로셀 인터랙션)
    if (card.props.layout.type === "grid" && ["imgcard", "listcard", "linkcard"].includes(rule.usage) && cells.length >= 3 && cells.length % 2 === 1) {
      card.props.layout = ROW(rule.usage, !!pick.dense);
      notes.push(`${secWhere}: 카드 ${cells.length}개(홀수) → 2열 그리드 대신 가로 한 줄 배치, 디바이스 폭을 넘으면 가로 스크롤`);
    }
    // 테이블 2개의 행 텍스트가 좁으면(모바일 2열 셀 폭 안에 1줄) 모바일에서도 2열로 나란히 배치
    if (rule.usage === "tablecard" && cells.length >= 2 && card.props.layout.type === "grid") {
      const widest = Math.max(...cells.flatMap((c) => (c.slots.meta?.items || []).map((r) => textWidthPx(String(r), TABLE_COMPACT.rowFontPx))));
      const widestTitle = Math.max(...cells.map((c) => textWidthPx(c.slots.title?.text || "", TABLE_COMPACT.titleFontPx)));
      const compact = widest <= TABLE_COMPACT.rowMaxPx && widestTitle <= TABLE_COMPACT.titleMaxPx;
      card.props.layout.settings.columns.mobile = compact ? 2 : 1;
      notes.push(compact ? `${secWhere}: 표 행 텍스트가 좁아(최대 ${Math.round(widest)}px ≤ ${TABLE_COMPACT.rowMaxPx}px) 모바일도 2열 배치` : `${secWhere}: 표 행 텍스트가 넓어(최대 ${Math.round(widest)}px) 모바일 1열 스택`);
    }
    // 카드 타이틀은 1줄(ellipsis) 또는 2줄 제한 — 폭을 넘으면 리포트에 올려 카피를 줄이게 한다
    const cardMetric = rule.usage === "imgcard" ? (cardType === "leading-asset" ? SLOT_METRICS.leadingTitle : SLOT_METRICS.imgcardTitle) : rule.usage === "reviewcard" ? SLOT_METRICS.reviewTitle : rule.usage === "listcard" ? SLOT_METRICS.listcardTitle : rule.usage === "pillcard" ? SLOT_METRICS.pillTitle : rule.usage === "stepcard" ? SLOT_METRICS.stepTitle : rule.usage === "linkcard" ? SLOT_METRICS.linkGroupTitle : null;
    if (cardMetric) items.forEach((it, i) => { const t = it.title; if (!t) return; const r = breakLines(t, { maxWidthPx: cardMetric.mobile.w, fontPx: cardMetric.mobile.f, maxLines: cardMetric.maxLines }); if (r.overflow) breaks.push({ where: `${where[id]}.items[${i}].title`, from: t, overflow: true, maxLinePx: Math.round(r.maxLinePx), limitPx: cardMetric.mobile.w, maxLines: cardMetric.maxLines }); });
    // 리스트 타입 서브타이틀(1줄 ellipsis)도 모바일 폭 검사
    if (rule.usage === "pillcard") items.forEach((it, i) => { const t = it.body; if (!t) return; const m = SLOT_METRICS.pillBody; const r = breakLines(t, { maxWidthPx: m.mobile.w, fontPx: m.mobile.f, maxLines: 1 }); if (r.overflow) breaks.push({ where: `${where[id]}.items[${i}].body`, from: t, overflow: true, maxLinePx: Math.round(r.maxLinePx), limitPx: m.mobile.w, maxLines: 1 }); });
    out.push({ ...base, props: { ...TL, ...((b) => (b ? { background: b } : {}))(sanitizeBackground(s.background, where[id], assetLog)), sectionTitle: autoBreak(`${where[id]}.title`, s.title || "", SLOT_METRICS.sectionTitle, { preferTwoLinesFrom: 12 }), sectionSubtitle: s.subtitle || "" }, slots: { content: [card] } });
  }

  for (const a of assetLog) a.where = a.where.replace(/^sec-[a-z-]+-\d+/, (m) => where[m] || m);
  const now = new Date().toISOString();
  const doc = {
    id: `doc-${meta.slug || "draft"}`,
    schemaVersion: "1.0.0",
    meta: { slug: meta.slug || "draft", title: meta.title || "랜딩페이지 시안", description: meta.description || "", category: meta.category || "other", owners: {}, titleLayout },
    sections: out,
    audit: { createdAt: now, updatedAt: now, createdBy: spec.author || "lp-harness", updatedBy: spec.author || "lp-harness" },
  };
  return { doc, assetLog, notes, where, breaks, titleLayout, cardChoices };
}
