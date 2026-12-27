"use client";

interface DottedSpinnerProps {
  size?: number;
  dotSize?: number;
  color?: string;
  className?: string;
}

const DOT_COUNT = 12;

export function DottedSpinner({
  size = 56,
  dotSize = 7,
  color = "#643143",
  className = "",
}: DottedSpinnerProps) {
  const radius = (size - dotSize) / 2;
  const center = size / 2;

  return (
    <div
      className={`relative inline-block ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {Array.from({ length: DOT_COUNT }).map((_, index) => {
        const angleRad = ((index * 360) / DOT_COUNT - 90) * (Math.PI / 180);
        const left = center + radius * Math.cos(angleRad);
        const top = center + radius * Math.sin(angleRad);
        const delay = `${(-1.05 * (DOT_COUNT - index)) / DOT_COUNT}s`;
        const staticOpacity = 0.2 + (index / (DOT_COUNT - 1)) * 0.8;

        return (
          <span
            key={index}
            className="ihd-spinner-dot absolute rounded-full"
            style={{
              width: dotSize,
              height: dotSize,
              left,
              top,
              backgroundColor: color,
              opacity: staticOpacity,
              transform: "translate(-50%, -50%)",
              animationDelay: delay,
            }}
          />
        );
      })}
    </div>
  );
}
