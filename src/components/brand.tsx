import { Network } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/ui";

export function AppLogo({
  href = "/",
  inverted = false,
  className,
}: {
  href?: string;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-3 text-sm font-semibold tracking-tight",
        inverted ? "text-white" : "text-[#101713]",
        className,
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-[6px] border",
          inverted
            ? "border-[#78f29a]/50 bg-[#78f29a] text-[#06100b]"
            : "border-[#0f2215] bg-[#0b1110] text-[#78f29a]",
        )}
      >
        <Network size={18} />
      </span>
      FlowPass
    </Link>
  );
}
