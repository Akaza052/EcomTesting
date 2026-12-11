import { Activity, Download } from "lucide-react";
import { useMemo, useState } from "react";
import { Alert } from "@/components/feedback/Alert";
import { EmptyState } from "@/components/feedback/EmptyState";
import { SearchInput } from "@/components/forms/SearchInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pagination } from "@/components/tables/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { usePhase5Store } from "@/stores/phase5Store";
import type { ActivitySeverity } from "@/types/phase5.types";
import { downloadTextFile, toCsv } from "@/utils/exportFile";
import { getTodayIsoDate } from "@/utils/formatters";

function getSeverityVariant(
  severity: ActivitySeverity,
): "info" | "warning" | "danger" {
  switch (severity) {
    case "Critical":
      return "danger";
    case "Warning":
      return "warning";
    default:
      return "info";
  }
}

export function AdminActivityLogsPage() {
  const activityLogs = usePhase5Store((state) => state.activityLogs);

  const [searchQuery, setSearchQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState<
    "ALL" | ActivitySeverity
  >("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const modules = useMemo(() => {
    const unique = new Set(activityLogs.map((log) => log.module));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [activityLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activityLogs.filter((log) => {
      if (moduleFilter !== "ALL" && log.module !== moduleFilter) return false;
      if (severityFilter !== "ALL" && log.severity !== severityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        log.actorName.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q)
      );
    });
  }, [activityLogs, moduleFilter, searchQuery, severityFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedLogs = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, pageSize, safePage]);

  function handleExportLogs() {
    const csv = toCsv(
      ["Timestamp", "Actor", "Email", "Role", "Module", "Action", "Target", "Severity", "IP"],
      filteredLogs.map((log) => [
        log.timestamp,
        log.actorName,
        log.actorEmail,
        log.roleName,
        log.module,
        log.action,
        log.target,
        log.severity,
        log.ipAddress,
      ]),
    );
    downloadTextFile(`admin-activity-logs-${getTodayIsoDate()}.csv`, csv, "text/csv");
    setExportMessage(`Exported ${filteredLogs.length} activity log record(s) to CSV.`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Logs"
        description="Immutable audit trail of administrator actions across commerce, CMS, and security modules."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={handleExportLogs}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Export Logs CSV
          </Button>
        }
      />

      {exportMessage && <Alert variant="success">{exportMessage}</Alert>}

      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <SearchInput
              aria-label="Search activity logs"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by actor, action, or target..."
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter logs by module"
              value={moduleFilter}
              onChange={(event) => {
                setModuleFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All modules</option>
              {modules.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter logs by severity"
              value={severityFilter}
              onChange={(event) => {
                setSeverityFilter(
                  event.target.value as "ALL" | ActivitySeverity,
                );
                setCurrentPage(1);
              }}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All severities</option>
              <option value="Info">Info</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        {paginatedLogs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Activity className="h-5 w-5" aria-hidden="true" />}
              title="No activity logs found"
              description="No audit entries match your search or filter settings."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Administrator</th>
                    <th className="px-5 py-3.5">Module</th>
                    <th className="px-5 py-3.5">Action & Target</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5">IP & Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {log.actorName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {log.roleName} · {log.actorEmail}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="neutral">{log.module}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">
                          {log.action}
                        </p>
                        <p className="text-xs text-slate-500">
                          Target: {log.target}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={getSeverityVariant(log.severity)}>
                          {log.severity}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        <p className="font-mono">{log.ipAddress}</p>
                        <p className="text-slate-400">{log.timestamp}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredLogs.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
            />
          </>
        )}
      </Card>
    </div>
  );
}

