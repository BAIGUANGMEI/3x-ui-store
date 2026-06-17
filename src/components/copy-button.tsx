"use client";

import { Check, Clipboard, Download } from "lucide-react";
import { useState } from "react";
import { cn, ui } from "@/lib/ui";

export function CopyButton({ value, label = "复制" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      className={cn(ui.secondaryButton, "h-9 px-3")}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      type="button"
    >
      {copied ? <Check size={15} className="text-[#237a3d]" /> : <Clipboard size={15} />}
      {copied ? "已复制" : label}
    </button>
  );
}

export function DownloadQrButton({ dataUrl, filename }: { dataUrl: string; filename: string }) {
  return (
    <button
      className={cn(ui.secondaryButton, "h-9 px-3")}
      onClick={() => {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = filename;
        link.click();
      }}
      type="button"
    >
      <Download size={15} />
      下载二维码
    </button>
  );
}
