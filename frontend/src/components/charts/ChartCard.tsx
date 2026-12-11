import type { ReactNode } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Skeleton } from "@/components/feedback/Skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/utils/cn";

interface ChartCardProps {
  title: string;
  description: string;
  headerRight?: ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  heightClassName?: string;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  headerRight,
  isLoading = false,
  isEmpty = false,
  emptyTitle = "No analytics data for this range",
  emptyDescription = "Try widening the date range or selecting another preset.",
  heightClassName = "h-72",
  children,
}: ChartCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </CardHeader>

      <CardContent className="flex-1 p-5 sm:p-6">
        {isLoading ? (
          <div className={cn("flex flex-col justify-between gap-4", heightClassName)}>
            <div className="flex items-end gap-3 pt-4 h-full">
              <Skeleton className="h-2/5 flex-1" />
              <Skeleton className="h-3/5 flex-1" />
              <Skeleton className="h-4/5 flex-1" />
              <Skeleton className="h-3/5 flex-1" />
              <Skeleton className="h-full flex-1" />
              <Skeleton className="h-4/5 flex-1" />
            </div>
            <div className="flex justify-between gap-2">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-12" />
            </div>
          </div>
        ) : isEmpty ? (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            className={heightClassName}
          />
        ) : (
          <div className={cn("w-full min-w-0", heightClassName)}>{children}</div>
        )}
      </CardContent>
    </Card>
  );
}

