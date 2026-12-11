import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/feedback/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/utils/cn";

export type StatCardTone = "default" | "info" | "success" | "warning" | "danger";

export interface StatCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  description: string;
  deltaPercent?: number;
  statusLabel?: string;
  tone?: StatCardTone;
  isLoading?: boolean;
}

const ICON_TONE_CLASSES: Record<StatCardTone, string> = {
  default: "bg-slate-100 text-slate-700",
  info: "bg-blue-50 text-blue-600",
  success: "bg-emerald-50 text-emerald-600",
  warning: "bg-amber-50 text-amber-600",
  danger: "bg-red-50 text-red-600",
};

export function StatCard({
  title,
  value,
  icon,
  description,
  deltaPercent,
  statusLabel,
  tone = "default",
  isLoading = false,
}: StatCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-9 rounded-lg" />
          </div>
          <Skeleton className="h-7 w-28" />
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const hasDelta = typeof deltaPercent === "number";
  const isPositive = (deltaPercent ?? 0) >= 0;

  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              ICON_TONE_CLASSES[tone],
            )}
          >
            {icon}
          </div>
        </div>

        <p className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900">
          {value}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500">{description}</span>

          {hasDelta ? (
            <Badge variant={isPositive ? "success" : "danger"} className="gap-0.5">
              {isPositive ? (
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
              )}
              {`${isPositive ? "+" : ""}${deltaPercent.toFixed(1)}%`}
            </Badge>
          ) : statusLabel ? (
            <Badge
              variant={
                tone === "warning"
                  ? "warning"
                  : tone === "danger"
                    ? "danger"
                    : tone === "info"
                      ? "info"
                      : "neutral"
              }
            >
              {statusLabel}
            </Badge>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

