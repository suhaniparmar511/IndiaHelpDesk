import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input({
  label,
  error,
  helperText,
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#292329]"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#292329] placeholder:text-[#766B71] transition-colors focus:border-[#643143] focus:outline-none ${
          error ? "border-red-500" : "border-[#EADFE3]"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-700">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[#766B71]">{helperText}</p>
      )}
    </div>
  );
}
