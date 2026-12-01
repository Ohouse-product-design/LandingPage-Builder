"use client";

import { cn } from "@/lib/cn";
import type { Section } from "@/schema/doc";
import SectionTitleBlock, { containerPad, contentWidth } from "./SectionTitleBlock";
import { BoxButton, InputField } from "@/components/ods";

export default function CtaFormTemplate({ section }: { section: Section }) {
  const fields = section.slots["fields"] ?? [];
  const submit = (section.props["submitLabel"] as string) ?? "신청";
  return (
    <div className={cn(containerPad, "bg-ods-surface-light")}>
      <div className={contentWidth("content")}>
      <SectionTitleBlock section={section} />
      <div className="rounded-ods-12 bg-white p-5">
        {fields.length === 0 ? (
          <div className="rounded-ods-8 border border-dashed border-ods-border p-6 text-center text-ods-body-md text-ods-text-tertiary">
            폼 필드를 추가해주세요
          </div>
        ) : (
          fields.map((f) => (
            <div key={f.id} className="mb-3">
              <div className="mb-1 text-ods-caption text-ods-text-secondary">
                {(f.props["label"] as string) ?? ""}
              </div>
              <InputField.Root size="medium">
                <InputField.Input
                  aria-label={(f.props["label"] as string) ?? ""}
                  placeholder={(f.props["placeholder"] as string) ?? ""}
                  keyboardType={f.props["fieldType"] === "tel" ? "phone" : f.props["fieldType"] === "email" ? "email" : "default"}
                  readOnly
                  tabIndex={-1}
                />
              </InputField.Root>
            </div>
          ))
        )}
        <BoxButton size="extra-large" variant="brand-solid" fullWidth className="mt-2">
          <BoxButton.Slot side="center"><BoxButton.Label>{submit}</BoxButton.Label></BoxButton.Slot>
        </BoxButton>
      </div>
      </div>
    </div>
  );
}
