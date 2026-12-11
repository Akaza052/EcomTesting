import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ hasError = false, leftIcon, rightElement, className, ...props }, ref) => {
    return (
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3 flex items-center text-slate-400"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          aria-invalid={hasError}
          className={cn(
            "h-10 w-full rounded-lg border bg-white text-sm text-slate-900 placeholder:text-slate-400",
            "transition-colors duration-150 focus:outline-none focus:ring-2",
            leftIcon ? "pl-10" : "pl-3.5",
            rightElement ? "pr-10" : "pr-3.5",
            hasError
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-blue-100",
            "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
            className,
          )}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-2 flex items-center">
            {rightElement}
          </span>
        )}
      </div>
    );
  },
);

TextInput.displayName = "TextInput";

