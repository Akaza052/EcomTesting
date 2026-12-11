import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Props = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };
export const Input = forwardRef<HTMLInputElement, Props>(({ className, invalid, ...props }, ref) => (
  <input
    ref={ref}
    aria-invalid={invalid || undefined}
    className={cn(
      "h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-ink placeholder:text-ink-faint transition focus:outline-none focus:ring-4 disabled:bg-paper",
      invalid ? "border-danger-600 focus:ring-danger-600/15" : "border-line-strong hover:border-ink-faint focus:border-brand-500 focus:ring-brand-500/15",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

