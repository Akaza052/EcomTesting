import { forwardRef, type ChangeEvent, type InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "checked"> {
  label?: string;
  description?: string;
  checked?: boolean | "indeterminate";
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      id,
      className,
      checked,
      onChange,
      onCheckedChange,
      ...props
    },
    ref,
  ) => {
    const resolvedChecked =
      checked === "indeterminate" ? false : checked;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      onCheckedChange?.(event.target.checked);
    };

    const inputElement = (
      <input
        ref={ref}
        id={id}
        type="checkbox"
        checked={resolvedChecked}
        onChange={handleChange}
        className={cn(
          "h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1",
          label ? "mt-0.5" : className,
        )}
        {...props}
      />
    );

    if (!label && !description) {
      return inputElement;
    }

    return (
      <label
        htmlFor={id}
        className={cn(
          "inline-flex cursor-pointer items-start gap-2.5 select-none",
          className,
        )}
      >
        {inputElement}
        <span className="text-sm leading-tight">
          {label && <span className="font-medium text-slate-700">{label}</span>}
          {description && (
            <span className="mt-0.5 block text-xs text-slate-500">
              {description}
            </span>
          )}
        </span>
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";
