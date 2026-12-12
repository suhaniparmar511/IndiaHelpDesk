import type { ReactNode } from "react";

type BadgeVariant = "default" | "burgundy" | "success" | "warning" | "neutral";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const BADGE_STYLES: Record<BadgeVariant, string> = {
  default: "border-[#EADFE3] bg-[#F8F5F6] text-[#643143]",
  burgundy: "border-[#643143] bg-[#643143] text-white",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  neutral: "border-[#EADFE3] bg-white text-[#766B71]",
};

export function Badge({
  variant = "default",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
