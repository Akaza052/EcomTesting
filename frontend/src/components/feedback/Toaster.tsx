import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

type Listener = (items: ToastItem[]) => void;

let nextId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) {
    listener(toasts);
  }
}

function dismissToast(id: number) {
  toasts = toasts.filter((item) => item.id !== id);
  emit();
}

function addToast(message: string, tone: ToastTone) {
  const id = nextId++;
  toasts = [...toasts, { id, message, tone }];
  emit();
  window.setTimeout(() => {
    dismissToast(id);
  }, 4000);
}

export const toast = {
  success: (message: string) => addToast(message, "success"),
  error: (message: string) => addToast(message, "error"),
  info: (message: string) => addToast(message, "info"),
};

const TONE_STYLES: Record<ToastTone, { box: string; Icon: typeof Info }> = {
  success: {
    box: "border-emerald-200 bg-white text-slate-900",
    Icon: CheckCircle2,
  },
  error: {
    box: "border-red-200 bg-white text-slate-900",
    Icon: AlertCircle,
  },
  info: {
    box: "border-blue-200 bg-white text-slate-900",
    Icon: Info,
  },
};

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>(toasts);

  useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {items.map((item) => {
        const { box, Icon } = TONE_STYLES[item.tone];
        return (
          <div
            key={item.id}
            role={item.tone === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg",
              box,
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                item.tone === "success"
                  ? "text-emerald-600"
                  : item.tone === "error"
                    ? "text-red-600"
                    : "text-blue-600",
              )}
              aria-hidden="true"
            />
            <span className="flex-1">{item.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(item.id)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
