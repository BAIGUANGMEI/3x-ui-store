export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const ui = {
  panel:
    "rounded-[6px] border border-[#dfe7dc] bg-white shadow-[0_1px_0_rgba(12,20,16,0.04)]",
  panelMuted: "rounded-[6px] border border-[#dfe7dc] bg-[#f8faf6]",
  darkPanel: "rounded-[6px] border border-white/10 bg-white/[0.035]",
  primaryButton:
    "inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#78f29a] px-4 text-sm font-semibold text-[#06100b] transition hover:bg-[#9bffb4]",
  secondaryButton:
    "inline-flex items-center justify-center gap-2 rounded-[6px] border border-[#cfd9cf] bg-white px-4 text-sm font-semibold text-[#172019] transition hover:bg-[#f3f7f1]",
  ghostDarkButton:
    "inline-flex items-center justify-center gap-2 rounded-[6px] border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.08]",
  field:
    "rounded-[6px] border border-[#cfd9cf] bg-white px-3 text-sm text-[#111a14] outline-none transition placeholder:text-[#879186] focus:border-[#54d879] focus:ring-2 focus:ring-[#78f29a]/30",
  eyebrow:
    "text-xs font-semibold uppercase tracking-[0.18em] text-[#237a3d]",
  mutedText: "text-[#626d63]",
  mono: "font-mono tabular-nums",
};
