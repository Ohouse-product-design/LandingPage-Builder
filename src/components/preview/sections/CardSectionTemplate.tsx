"use client";

import { cn } from "@/lib/cn";
import type { AssetSlotModalOpenContext } from "@/schema/asset-modal-context";
import type { CardProps } from "@/schema/card";
import type { ComponentInstance, Section, Viewport } from "@/schema/doc";
import Card from "../Card";
import SectionTitleBlock, { containerPad, contentWidth, titleLayoutOf } from "./SectionTitleBlock";

export type CardSectionBg = "white" | "gray" | "light";

function getCardProps(instance: ComponentInstance | undefined): CardProps | null {
  if (!instance || instance.preset !== "card") return null;
  return instance.props as unknown as CardProps;
}

export default function CardSectionTemplate({
  section,
  viewport,
  bg,
  onRequestAssetSlot,
}: {
  section: Section;
  viewport: Viewport;
  bg: CardSectionBg;
  onRequestAssetSlot?: (ctx: AssetSlotModalOpenContext) => void;
}) {
  const cardInstance = (section.slots["content"] ?? [])[0];
  const cardProps = getCardProps(cardInstance);
  // 강조 배경(2026-12): 섹션 배경만 자유 색 허용, 카드·텍스트 토큰은 ODS 그대로
  const customBg = section.props["background"] as string | undefined;
  const bgClass =
    bg === "white"
      ? "bg-white"
      : bg === "gray"
        ? "bg-ods-surface-gray"
        : "bg-ods-surface-light";

  return (
    <div className={cn(containerPad, !customBg && bgClass)} style={customBg ? { background: customBg } : undefined}>
      <div className={contentWidth(cardProps?.layout.type === "carousel" ? "carousel" : "content")}>
      <SectionTitleBlock section={section} />
      {cardProps ? (
        <Card
          usage={cardProps.usage}
          layout={cardProps.layout}
          cells={cardProps.cells}
          cardType={cardProps.cardType}
          viewport={viewport}
          titleLayout={titleLayoutOf(section)}
          previewAsset={
            onRequestAssetSlot && cardInstance
              ? {
                  sectionId: section.id,
                  componentId: cardInstance.id,
                  onRequestSlot: onRequestAssetSlot,
                }
              : undefined
          }
        />
      ) : (
        <div className="rounded-ods-8 border border-dashed border-ods-border p-6 text-center text-ods-body-md text-ods-text-tertiary">
          카드 컨테이너가 비어있습니다 — 인스펙터에서 추가하세요
        </div>
      )}
      </div>
    </div>
  );
}
