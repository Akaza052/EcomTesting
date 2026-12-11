import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/utils/cn";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hasError?: boolean;
  options: readonly (SelectOption | string)[];
  placeholder?: string;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  (
    {
      label,
      error,
      hasError = false,
      options,
      placeholder,
      id,
      className,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const isInvalid = hasError || Boolean(error);
    const resolvedPlaceholder =
      placeholder !== undefined ? placeholder : label ? "Select" : undefined;

    const selectElement = (
      <select
        id={selectId}
        ref={ref}
        aria-invalid={isInvalid}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={cn(
          "h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900",
          "transition-colors duration-150 focus:outline-none focus:ring-2",
          isInvalid
            ? "border-red-400 focus:border-red-500 focus:ring-red-200"
            : "border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-blue-100",
          "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
          !label && className,
        )}
        {...props}
      >
        {resolvedPlaceholder !== undefined && (
          <option value="">{resolvedPlaceholder}</option>
        )}
        {options.map((option) => {
          const normalized =
            typeof option === "string"
              ? { value: option, label: option, disabled: false }
              : option;
          return (
            <option
              key={normalized.value}
              value={normalized.value}
              disabled={normalized.disabled}
            >
              {normalized.label}
            </option>
          );
        })}
      </select>
    );

    if (!label) {
      return selectElement;
    }

    return (
      <div className={cn("space-y-1.5", className)}>
        <Label htmlFor={selectId}>{label}</Label>
        {selectElement}
        {error && (
          <p
            id={`${selectId}-error`}
            role="alert"
            className="text-xs font-medium text-red-600"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

SelectField.displayName = "SelectField";
