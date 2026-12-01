"use client";

import { cn } from "@/lib/cn";
import type { AssetSlotModalOpenContext } from "@/schema/asset-modal-context";
import type { Section, Viewport } from "@/schema/doc";
import { IconPhoto } from "@bucketplace/icons";
import OdsAssetRenderer from "../OdsAssetRenderer";
import { containerPad, contentWidth, titleLayoutOf } from "./SectionTitleBlock";

/**
 * 목업 섹션 — 실제 서비스 화면 소개 (2026-10 추가)
 *
 * 레퍼런스: 타이틀(2줄) → 설명(2줄) → 하늘색 라운드 컨테이너 안에 폰 목업(상단 정렬, 하단은 컨테이너에 잘림)
 *   - 섹션 배경: surface.gray(full width) / 목업 컨테이너: 흰색 rounded-24, 폰 상단 패딩 32
 *   - 정적 export 에서 섹션 리빌 시 폰이 scale .8 → 1, y +20 → 0 으로 올라오는 애니메이션(PAGE_CSS, data-mockup-phone)
 *   - 태그 뱃지는 쓰지 않는다 (2026-10 결정) — 스펙 tag 는 무시
 *   - 화면 출처(2026-12 규칙): **Loom 아카이브 캡처만**. mobile·tablet 뷰포트 = 폰 프레임 + `screen`(env web-375, 375:840 @2x),
 *     desktop 뷰포트 = 브라우저 프레임 + `screenDesktop`(env web-1024, 1024:832). 해당 env 캡처가 없으면 그 뷰포트는 placeholder("화면 미정")
 *   - 타이틀 레이아웃: center → 텍스트 중앙, split → 좌측 (페이지 공통 규칙)
 *   - 텍스트 블록과 목업은 모든 뷰포트에서 세로 스택 (콘텐츠 컨테이너 720 안)
 */
/**
 * 목업 프레임 규격 (2026-12 · Mobbin 서비스 소개 LP 레퍼런스 실측 기반, 8px 그리드)
 *   폰(web-375 캡처)
 *     - 폭: 컬럼 720 기준 300(42%), 모바일 컬럼(343) 기준 240(70%) — Mobbin 단일 폰 섹션의 폰 폭 비율(데스크톱 20~40% / 모바일 카드 60~70%)
 *     - 베젤: 8 (폭의 ~3%, iPhone 실기 비율) · 바깥 radius: 폭의 ~15% (300→44, 240→36) · 안쪽 radius = 바깥 − 베젤
 *     - 화면 비율 375:840, 컨테이너가 폰 높이의 56% 만 보여주고 하단은 잘림(Mobbin 크롭형 45~60%) · 상단 오프셋 32
 *     - 그림자 0 24px 48px rgba(0,0,0,.16)
 *   브라우저(web-1024 캡처, desktop 뷰포트)
 *     - 폭: 640(컬럼의 89%, Mobbin 80~90%) · radius 12(폭의 ~2%) · 크롬 바 32(폭의 5%) + 점 3개 · 1px #E0E0E0 테두리
 *     - 화면 비율 1024:832, 컨테이너가 프레임 높이의 60% 만 보여줌 · 상단 오프셋 32
 *   하네스(assemble.screenToDataUri)도 같은 비율로 상단 크롭해 임베드한다 — 보이는 영역 + 여유 12%
 */
export const MOCKUP_FRAME = {
  phone: { widthDesktop: 300, widthMobile: 240, bezel: 8, radiusRatio: 0.147, ratio: 840 / 375, visible: 0.56, top: 32, shadow: "0 24px 48px rgba(0,0,0,0.16)" },
  browser: { width: 640, radius: 12, bar: 32, ratio: 832 / 1024, visible: 0.6, top: 32, shadow: "0 24px 48px rgba(0,0,0,0.16)" },
} as const;
const r4 = (n: number) => Math.round(n / 4) * 4; // 4 배수 토큰으로 반올림

export default function MockupTemplate({
  section,
  viewport,
  onRequestAssetSlot,
}: {
  section: Section;
  viewport: Viewport;
  onRequestAssetSlot?: (ctx: AssetSlotModalOpenContext) => void;
}) {
  const title = section.props["sectionTitle"] as string | undefined;
  const body = section.props["sectionSubtitle"] as string | undefined;
  const isDesktop = viewport === "desktop";
  const screen = section.assets.find((a) => a.slotName === (isDesktop ? "screenDesktop" : "screen"))?.asset ?? null;
  const centered = titleLayoutOf(section) === "center";
  const F = MOCKUP_FRAME;
  const phoneW = viewport === "mobile" ? F.phone.widthMobile : F.phone.widthDesktop;
  const phoneOuterR = r4(phoneW * F.phone.radiusRatio); // 300→44 · 240→36
  const phoneInnerR = phoneOuterR - F.phone.bezel;
  const screenH = Math.round(phoneW * F.phone.ratio);
  const browserW = F.browser.width;
  const browserH = Math.round(browserW * F.browser.ratio);
  // 컨테이너 높이 = 상단 오프셋 + 프레임의 보이는 비율(폰 56% / 브라우저 60%). 나머지는 컨테이너에 잘려 "화면이 이어지는" 인상
  const containerH = isDesktop ? F.browser.top + Math.round((F.browser.bar + browserH) * F.browser.visible) : F.phone.top + Math.round((screenH + F.phone.bezel * 2) * F.phone.visible);
  const editSlot = onRequestAssetSlot ? () => onRequestAssetSlot({ sectionId: section.id, componentId: null, slotName: isDesktop ? "screenDesktop" : "screen" }) : undefined;
  const placeholder = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-ods-surface-light text-ods-text-tertiary" aria-label="화면 미정" title={`화면 미정 — Loom ${isDesktop ? "web-1024" : "web-375"} 캡처 필요`}>
      <IconPhoto size={28} />
      <span className="font-pretendard text-[13px] tracking-[-0.3px]">화면 미정</span>
    </div>
  );

  return (
    <div className={cn(containerPad, "bg-ods-surface-gray")}>
      <div className={contentWidth("content")}>
      <div className={cn("mb-6 flex flex-col gap-3 md:mb-8", centered ? "items-center text-center" : "items-start text-left")}>
        {title && (
          <h2
            className="whitespace-pre-line font-pretendard text-[24px] font-bold leading-[34px] tracking-[-0.3px] text-ods-text-primary md:text-[30px] md:leading-[42px]"
            style={{ textWrap: "balance" } as React.CSSProperties}
          >
            {title}
          </h2>
        )}
        {body && (
          <p className="whitespace-pre-line font-pretendard text-[16px] leading-6 tracking-[-0.3px] text-ods-text-secondary md:text-[18px] md:leading-7">
            {body}
          </p>
        )}
      </div>

      <div
        className="relative mx-auto w-full overflow-hidden rounded-[24px]"
        style={{ background: "#FFFFFF", height: containerH, maxWidth: 720 }}
        data-mockup
      >
        {isDesktop ? (
          /* 브라우저 프레임(PC) — 상단 32px, 폭 640, 하단은 컨테이너에 잘림. 리빌 애니메이션은 폰과 동일(data-mockup-phone) */
          <div
            className="absolute left-1/2 top-8 -translate-x-1/2 overflow-hidden border border-[#E0E0E0] bg-[#F0F1F3]"
            style={{ width: browserW, borderRadius: F.browser.radius, boxShadow: F.browser.shadow, transformOrigin: "50% 0" }}
            data-mockup-phone
            data-mockup-frame="browser"
            aria-hidden={!screen}
          >
            <div className="flex items-center gap-2 px-3" style={{ height: F.browser.bar }} aria-hidden>
              <span className="size-2 rounded-full bg-[#C2C8CC]" /><span className="size-2 rounded-full bg-[#C2C8CC]" /><span className="size-2 rounded-full bg-[#C2C8CC]" />
            </div>
            <div className="relative overflow-hidden bg-white" style={{ width: browserW, height: browserH }}>
              {screen ? <OdsAssetRenderer asset={screen} className="h-full w-full object-cover object-top" onRequestSlotEdit={editSlot} /> : placeholder}
            </div>
          </div>
        ) : (
          /* 폰 프레임 — 상단 32px 에서 시작, 하단은 컨테이너에 잘림. transform-origin 상단 중앙(scale 애니메이션) */
          <div
            className="absolute left-1/2 top-8 -translate-x-1/2 bg-[#1C1C1E]"
            style={{ width: phoneW + F.phone.bezel * 2, padding: F.phone.bezel, borderRadius: phoneOuterR, boxShadow: F.phone.shadow, transformOrigin: "50% 0" }}
            data-mockup-phone
            data-mockup-frame="phone"
            aria-hidden={!screen}
          >
            <div className="relative overflow-hidden bg-white" style={{ width: phoneW, height: screenH, borderRadius: phoneInnerR }}>
              {screen ? <OdsAssetRenderer asset={screen} className="h-full w-full object-cover object-top" onRequestSlotEdit={editSlot} /> : placeholder}
              {/* 다이내믹 아일랜드 — Loom 캡처는 상태 바를 포함하므로 placeholder 일 때만 그린다 */}
              {!screen && <div className="absolute left-1/2 top-3 h-6 w-[88px] -translate-x-1/2 rounded-full bg-[#1C1C1E]" />}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
