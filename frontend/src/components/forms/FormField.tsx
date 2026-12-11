import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/utils/cn";

export interface FormFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "children"> {
  id?: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  labelRight?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  (
    {
      id,
      label,
      error,
      hint,
      required = false,
      labelRight,
      children,
      className,
      ...inputProps
    },
    ref,
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const describedBy = error
      ? `${fieldId}-error`
      : hint
        ? `${fieldId}-hint`
        : undefined;

    return (
      <div className={cn("space-y-1.5", className)}>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={fieldId}
            className="block text-sm font-medium text-slate-700"
          >
            {label}
            {required && (
              <span className="ml-0.5 text-red-500" aria-hidden="true">
                *
              </span>
            )}
          </label>
          {labelRight}
        </div>

        {children !== undefined ? (
          children
        ) : (
          <Input
            id={fieldId}
            ref={ref}
            invalid={Boolean(error)}
            aria-describedby={describedBy}
            required={required}
            {...inputProps}
          />
        )}

        {error ? (
          <p
            id={`${fieldId}-error`}
            role="alert"
            className="text-xs font-medium text-red-600"
          >
            {error}
          </p>
        ) : hint ? (
          <p id={`${fieldId}-hint`} className="text-xs text-slate-500">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

FormField.displayName = "FormField";
