/**
 * ODS 컴포넌트 어댑터 — `@bucketplace/design-system`(사내 nexus) 의 API·치수를 그대로 따르는 로컬 구현.
 *
 * 규칙(2026-12): 섹션 안의 모든 컨트롤(버튼·입력·스위치·아이콘 버튼)은 이 모듈을 통해서만 만든다.
 *   - 루트 엘리먼트에 `data-ods="<컴포넌트명>"` 를 찍고, 하네스(assemble.lintOds)가 그 마킹이 없는
 *     <button>/<input>/<select>/<textarea>/[role=switch] 를 error 로 잡는다.
 *   - 사내 패키지가 설치 가능해지면 이 파일의 구현만 `export { BoxButton, InputField, Switch, IconButton } from "@bucketplace/design-system"`
 *     로 바꾼다(스토리북 fe.co-workerhou.se/design-system 의 Parameter 표와 동일한 prop 이름 사용).
 *
 * 치수 출처: design-system Storybook (BoxButton: extra-large 48 / large 44 / medium 40 / small 32 / extra-small 28,
 *   radius 8(≥40)·6(≤32); InputField: medium 40·r8 / small 32·r6; Switch: medium/small; 색: brand #00A1FF, solid #141414,
 *   red #FF4650, normal border #E0E0E0, outlined 1.5px #141414, subtle rgba(0,0,0,.05)).
 */
"use client";

import { cn } from "@/lib/cn";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

// ───────────────────────────────────────────── BoxButton
export type BoxButtonSize = "extra-large" | "large" | "medium" | "small" | "extra-small";
export type BoxButtonVariant =
  | "normal" | "subtle" | "solid" | "outlined" | "ghost" | "weak-ghost"
  | "red-solid" | "brand-solid" | "brand-outlined" | "brand-ghost";

const BTN_SIZE: Record<BoxButtonSize, string> = {
  "extra-large": "h-12 rounded-ods-8 px-5 text-[16px] leading-5",
  large: "h-11 rounded-ods-8 px-5 text-[16px] leading-5",
  medium: "h-10 rounded-ods-8 px-4 text-[15px] leading-5",
  small: "h-8 rounded-[6px] px-3 text-[14px] leading-4",
  "extra-small": "h-7 rounded-[6px] px-2 text-[13px] leading-4",
};
const BTN_VARIANT: Record<BoxButtonVariant, string> = {
  normal: "border border-[#E0E0E0] bg-white text-ods-text-primary",
  subtle: "bg-black/5 text-ods-text-primary",
  solid: "bg-[#141414] text-white",
  outlined: "border-[1.5px] border-[#141414] bg-white text-ods-text-primary",
  ghost: "bg-transparent text-ods-text-primary",
  "weak-ghost": "bg-transparent text-ods-text-secondary",
  "red-solid": "bg-[#FF4650] text-white",
  "brand-solid": "bg-ods-primary text-white",
  "brand-outlined": "border border-ods-primary bg-white text-ods-primary",
  "brand-ghost": "bg-transparent text-ods-primary",
};

interface BoxButtonBaseProps {
  size: BoxButtonSize;
  variant: BoxButtonVariant;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  children: ReactNode;
}
type BoxButtonProps = BoxButtonBaseProps &
  (({ asChild?: false } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "disabled">) |
   ({ asChild: true; href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className" | "href">));

function BoxButtonRoot(props: BoxButtonProps) {
  const { size, variant, fullWidth, disabled, loading, className, children, ...rest } = props;
  const cls = cn(
    "inline-flex select-none items-center justify-center gap-1 whitespace-nowrap font-pretendard font-semibold tracking-[-0.3px] no-underline transition-colors",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-primary",
    BTN_SIZE[size], BTN_VARIANT[variant],
    fullWidth && "w-full",
    disabled && "pointer-events-none opacity-40",
    loading && "relative text-transparent",
    className
  );
  if ("asChild" in rest && rest.asChild) {
    const { asChild: _a, ...a } = rest as { asChild: true } & AnchorHTMLAttributes<HTMLAnchorElement>;
    return <a data-ods="BoxButton" data-ods-variant={variant} data-ods-size={size} aria-disabled={disabled || undefined} className={cls} {...a}>{children}</a>;
  }
  const { asChild: _b, ...b } = rest as { asChild?: false } & ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button data-ods="BoxButton" data-ods-variant={variant} data-ods-size={size} type={b.type ?? "button"} disabled={disabled} aria-busy={loading || undefined} className={cls} {...b}>
      {children}
      {loading && <span role="status" aria-label="loading" className="absolute inset-0 flex items-center justify-center text-current"><Spinner /></span>}
    </button>
  );
}
function BoxButtonSlot({ side, children, className }: { side: "left" | "center" | "right"; children: ReactNode; className?: string }) {
  return <span data-ods-slot={side} className={cn("inline-flex items-center", side === "left" && "mr-1", side === "right" && "ml-1", className)}>{children}</span>;
}
function BoxButtonLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("truncate", className)}>{children}</span>;
}
function BoxButtonIcon({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex size-5 items-center justify-center [&>svg]:size-full", className)}>{children}</span>;
}
export const BoxButton = Object.assign(BoxButtonRoot, { Slot: BoxButtonSlot, Label: BoxButtonLabel, Icon: BoxButtonIcon });

function Spinner() {
  return <svg viewBox="0 0 24 24" className="size-5 animate-spin" fill="none" aria-hidden><circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
}

// ───────────────────────────────────────────── IconButton
export function IconButton({ size = "medium", variant = "normal", label, className, children, ...rest }: { size?: "large" | "medium" | "small"; variant?: "normal" | "ghost" | "solid"; label: string; className?: string; children: ReactNode } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">) {
  const sz = { large: "size-11 [&>svg]:size-6", medium: "size-10 [&>svg]:size-5", small: "size-8 [&>svg]:size-4" }[size];
  const vr = { normal: "border border-[#E0E0E0] bg-white text-ods-text-primary", ghost: "bg-transparent text-ods-text-primary", solid: "bg-[#141414] text-white" }[variant];
  return (
    <button data-ods="IconButton" type={rest.type ?? "button"} aria-label={label} className={cn("inline-flex items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-primary", sz, vr, className)} {...rest}>
      {children}
    </button>
  );
}

// ───────────────────────────────────────────── InputField
export type InputFieldSize = "small" | "medium";
function InputFieldRoot({ size = "medium", error, disabled, readOnly, className, children, ...rest }: { size?: InputFieldSize; error?: boolean; disabled?: boolean; readOnly?: boolean; className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-ods="InputField" data-ods-size={size} data-disabled={disabled || undefined} data-readonly={readOnly || undefined} data-error={error || undefined}
      className={cn(
        "flex w-full items-center gap-2 border bg-white px-3 font-pretendard text-ods-text-primary transition-colors focus-within:border-[#141414]",
        size === "small" ? "h-8 rounded-[6px] text-[14px]" : "h-10 rounded-ods-8 text-[15px]",
        error ? "border-[#FF4650]" : "border-[#E0E0E0]",
        disabled && "pointer-events-none bg-black/5 text-ods-text-tertiary",
        readOnly && "bg-ods-surface-light",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
function InputFieldInput({ className, textAlign = "start", ...rest }: { textAlign?: "start" | "end"; clearable?: boolean; keyboardType?: string; textContentType?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const { clearable: _c, keyboardType, textContentType, ...input } = rest;
  const inputMode = ({ number: "numeric", decimal: "decimal", phone: "tel", email: "email", url: "url", search: "search" } as Record<string, InputHTMLAttributes<HTMLInputElement>["inputMode"]>)[keyboardType ?? ""];
  const type = ({ email: "email", url: "url", phone: "tel", password: "password", oneTimeCode: "text" } as Record<string, string>)[textContentType ?? ""];
  return (
    <input
      data-ods="InputField.Input"
      className={cn("h-full min-w-0 flex-1 bg-transparent font-pretendard leading-5 tracking-[-0.3px] outline-none placeholder:text-ods-text-tertiary", textAlign === "end" && "text-end", className)}
      inputMode={input.inputMode ?? inputMode} type={input.type ?? type ?? "text"}
      {...input}
    />
  );
}
function InputFieldSlot({ side, children, className }: { side: "left" | "right"; children: ReactNode; className?: string }) {
  return <span data-ods-slot={side} className={cn("flex shrink-0 items-center gap-1", className)}>{children}</span>;
}
function InputFieldIcon({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex size-[18px] items-center justify-center text-ods-text-tertiary [&>svg]:size-full", className)}>{children}</span>;
}
function InputFieldText({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("text-[14px] leading-5 text-ods-text-secondary", className)}>{children}</span>;
}
export const InputField = Object.assign(InputFieldRoot, { Root: InputFieldRoot, Input: InputFieldInput, Slot: InputFieldSlot, Icon: InputFieldIcon, Text: InputFieldText });

// ───────────────────────────────────────────── Switch
export function Switch({ size = "medium", checked, defaultChecked, onCheckedChange, disabled, className, name, value, ...rest }: { size?: "medium" | "small"; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (v: boolean) => void; disabled?: boolean; className?: string; name?: string; value?: string } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "onChange">) {
  const on = checked ?? defaultChecked ?? false;
  const track = size === "small" ? "h-5 w-9" : "h-7 w-12";
  const knob = size === "small" ? "size-4 data-[state=checked]:translate-x-4" : "size-6 data-[state=checked]:translate-x-5";
  return (
    <button
      data-ods="Switch" role="switch" type="button" aria-checked={on} data-state={on ? "checked" : "unchecked"} disabled={disabled}
      onClick={() => onCheckedChange?.(!on)}
      className={cn("relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors", track, on ? "bg-ods-primary" : "bg-[#C2C8CC]", disabled && "opacity-40", className)}
      {...rest}
    >
      {name && <input type="hidden" name={name} value={on ? value ?? "on" : ""} data-ods="Switch.value" />}
      <span data-state={on ? "checked" : "unchecked"} className={cn("block rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.25)] transition-transform", knob)} />
    </button>
  );
}

// ───────────────────────────────────────────── Chip (variants 탭·필터용)
export function Chip({ selected, size = "medium", className, children, ...rest }: { selected?: boolean; size?: "medium" | "small"; className?: string; children: ReactNode } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">) {
  return (
    <button data-ods="Chip" type={rest.type ?? "button"} aria-pressed={selected} className={cn("inline-flex shrink-0 items-center whitespace-nowrap rounded-full border font-pretendard font-semibold tracking-[-0.3px] transition-colors", size === "small" ? "h-8 px-3 text-[13px]" : "h-9 px-4 text-[14px]", selected ? "border-[#141414] bg-[#141414] text-white" : "border-[#E0E0E0] bg-white text-ods-text-primary", className)} {...rest}>
      {children}
    </button>
  );
}
