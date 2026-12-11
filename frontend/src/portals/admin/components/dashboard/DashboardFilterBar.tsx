import { Calendar, Eye, EyeOff, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  DashboardDateFilter,
  DateRangePreset,
} from "@/types/dashboard.types";
import { cn } from "@/utils/cn";

interface DashboardFilterBarProps {
  filter: DashboardDateFilter;
  periodLabel: string;
  isFetching: boolean;
  simulateEmpty: boolean;
  onSelectPreset: (preset: DateRangePreset) => void;
  onApplyCustomRange: (startDate: string, endDate: string) => void;
  onRefresh: () => void;
  onToggleEmptyPreview: () => void;
}

const PRESET_OPTIONS: Array<{ id: DateRangePreset; label: string }> = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "custom", label: "Custom date range" },
];

export function DashboardFilterBar({
  filter,
  periodLabel,
  isFetching,
  simulateEmpty,
  onSelectPreset,
  onApplyCustomRange,
  onRefresh,
  onToggleEmptyPreview,
}: DashboardFilterBarProps) {
  const [draftStart, setDraftStart] = useState(filter.startDate);
  const [draftEnd, setDraftEnd] = useState(filter.endDate);
  const [rangeError, setRangeError] = useState<string | null>(null);

  function handlePresetClick(preset: DateRangePreset) {
    setRangeError(null);
    if (preset === "custom") {
      setDraftStart(filter.startDate);
      setDraftEnd(filter.endDate);
    }
    onSelectPreset(preset);
  }

  function handleApplyCustom() {
    if (!draftStart || !draftEnd) {
      setRangeError("Both start and end dates are required.");
      return;
    }
    if (draftEnd < draftStart) {
      setRangeError("End date must be on or after start date.");
      return;
    }
    setRangeError(null);
    onApplyCustomRange(draftStart, draftEnd);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Commerce Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Showing metrics for{" "}
            <span className="font-medium text-slate-700">{periodLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Dashboard date range filter"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {PRESET_OPTIONS.map((option) => {
              const isActive = filter.preset === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handlePresetClick(option.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    isActive
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  {option.id === "custom" && (
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
            leftIcon={
              <RefreshCw
                className={cn("h-3.5 w-3.5", isFetching && "animate-spin")}
              />
            }
          >
            {isFetching ? "Refreshing" : "Refresh"}
          </Button>

          <Button
            type="button"
            variant={simulateEmpty ? "secondary" : "ghost"}
            size="sm"
            onClick={onToggleEmptyPreview}
            aria-pressed={simulateEmpty}
            leftIcon={
              simulateEmpty ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )
            }
          >
            {simulateEmpty ? "Show sample data" : "Empty state"}
          </Button>
        </div>
      </div>

      {filter.preset === "custom" && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="dashboard-start-date"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Start date
              </label>
              <input
                id="dashboard-start-date"
                type="date"
                value={draftStart}
                onChange={(event) => setDraftStart(event.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="dashboard-end-date"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                End date
              </label>
              <input
                id="dashboard-end-date"
                type="date"
                value={draftEnd}
                onChange={(event) => setDraftEnd(event.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleApplyCustom}
            >
              Apply range
            </Button>
          </div>

          {rangeError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {rangeError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

