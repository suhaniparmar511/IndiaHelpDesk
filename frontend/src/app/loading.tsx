import { DottedSpinner } from "@/components/common/DottedSpinner";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/65 backdrop-blur-[2px]"
    >
      <DottedSpinner size={56} dotSize={7} color="#643143" />
      <span className="sr-only">Loading page...</span>
    </div>
  );
}
