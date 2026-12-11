import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type HTMLAttributes,
  type InputHTMLAttributes,
} from "react";
import { cn } from "@/utils/cn";

interface RadioGroupContextValue {
  name: string;
  value?: string;
  onValueChange?: (value: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends HTMLAttributes<HTMLDivElement> {
  value?: string;
  onValueChange?: (value: string) => void;
  name?: string;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, value, onValueChange, name, children, ...props }, ref) => {
    const generatedName = useId();

    return (
      <RadioGroupContext.Provider
        value={{
          name: name ?? generatedName,
          value,
          onValueChange,
        }}
      >
        <div
          ref={ref}
          role="radiogroup"
          className={cn("grid gap-3", className)}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  },
);
RadioGroup.displayName = "RadioGroup";

export interface RadioItemProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "checked" | "onChange"
  > {
  value: string;
}

export const RadioItem = forwardRef<HTMLInputElement, RadioItemProps>(
  ({ className, value, ...props }, ref) => {
    const context = useContext(RadioGroupContext);
    const isChecked = context?.value === value;

    return (
      <input
        ref={ref}
        type="radio"
        name={context?.name}
        value={value}
        checked={isChecked}
        onChange={() => context?.onValueChange?.(value)}
        className={cn(
          "h-4 w-4 shrink-0 cursor-pointer accent-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1",
          className,
        )}
        {...props}
      />
    );
  },
);
RadioItem.displayName = "RadioItem";
