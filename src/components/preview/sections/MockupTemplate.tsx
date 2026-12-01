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
const PHONE_W = { mobile: 280, tablet: 320 } as const;
const SCREEN_RATIO = 840 / 375;
const DESKTOP_RATIO = 832 / 1024;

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
  const phoneW = PHONE_W[isDesktop ? "tablet" : viewport];
  const screenH = Math.round(phoneW * SCREEN_RATIO);
  // 컨테이너 높이: 폰 높이의 ~62% 만 보여주고 하단은 잘라 "화면이 이어지는" 인상 (레퍼런스). 데스크톱 브라우저 프레임은 폭 640 기준 비율 높이의 ~70%
  const browserW = 640;
  const browserH = Math.round(browserW * DESKTOP_RATIO);
  const containerH = isDesktop ? Math.round(browserH * 0.7) + 32 : Math.round(screenH * 0.62) + 8; // 상단 패딩 32 반영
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
            className="absolute left-1/2 top-8 -translate-x-1/2 overflow-hidden rounded-[12px] bg-[#E3E4E6] shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
            style={{ width: browserW, transformOrigin: "50% 0" }}
            data-mockup-phone
            data-mockup-frame="browser"
            aria-hidden={!screen}
          >
            <div className="flex h-7 items-center gap-1 px-3" aria-hidden>
              <span className="size-2 rounded-full bg-[#B9BCC2]" /><span className="size-2 rounded-full bg-[#B9BCC2]" /><span className="size-2 rounded-full bg-[#B9BCC2]" />
            </div>
            <div className="relative overflow-hidden bg-white" style={{ width: browserW, height: browserH }}>
              {screen ? <OdsAssetRenderer asset={screen} className="h-full w-full object-cover object-top" onRequestSlotEdit={editSlot} /> : placeholder}
            </div>
          </div>
        ) : (
          /* 폰 프레임 — 상단 32px 에서 시작, 하단은 컨테이너에 잘림. transform-origin 상단 중앙(scale 애니메이션) */
          <div
            className="absolute left-1/2 top-8 -translate-x-1/2 rounded-[44px] bg-[#1C1C1E] p-2 shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
            style={{ width: phoneW + 20, transformOrigin: "50% 0" }}
            data-mockup-phone
            aria-hidden={!screen}
          >
            <div className="relative overflow-hidden rounded-[36px] bg-white" style={{ width: phoneW, height: screenH }}>
              {screen ? <OdsAssetRenderer asset={screen} className="h-full w-full object-cover object-top" onRequestSlotEdit={editSlot} /> : placeholder}
              {/* 다이내믹 아일랜드 — Loom 캡처는 상태 바를 포함하므로 placeholder 일 때만 그린다 */}
              {!screen && <div className="absolute left-1/2 top-3 h-[26px] w-[90px] -translate-x-1/2 rounded-full bg-[#1C1C1E]" />}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
