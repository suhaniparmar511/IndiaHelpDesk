import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className = "", hover = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-[0_1px_2px_rgba(41,35,41,0.04)] ${
        hover
          ? "transition-all duration-200 hover:border-[#643143]/40 hover:shadow-[0_6px_20px_rgba(100,49,67,0.08)]"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
