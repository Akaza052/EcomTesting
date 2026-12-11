import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-slate-200/80", className)}
      {...props}
    />
  );
}

export function PageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="grid gap-8 lg:grid-cols-[1fr_390px]"
    >
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <Skeleton className="h-80 w-full" />
    </div>
  );
}

interface TableSkeletonProps {
  rows?: number;
  withThumbnail?: boolean;
}

export function TableSkeleton({
  rows = 5,
  withThumbnail = false,
}: TableSkeletonProps) {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0"
        >
          <div className="flex items-center gap-3">
            {withThumbnail && <Skeleton className="h-10 w-10 rounded-lg" />}
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

