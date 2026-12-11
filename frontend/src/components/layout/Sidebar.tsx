import { ChevronLeft, ChevronRight, Store, X } from "lucide-react";
import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { APP_CONFIG } from "@/app/config/appConfig";
import { ADMIN_NAV_GROUPS, ADMIN_NAV_ITEMS } from "@/app/config/navigation";
import { cn } from "@/utils/cn";

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!isMobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const renderNavContent = (mobileView: boolean) => {
    const compact = !mobileView && isCollapsed;

    return (
      <div className="flex h-full flex-col bg-slate-900 text-slate-300">
        {/* Brand header */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-slate-800 px-4",
            compact ? "justify-center" : "justify-between",
          )}
        >
          <NavLink
            to="/admin/dashboard"
            onClick={mobileView ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Store className="h-5 w-5" aria-hidden="true" />
            </div>
            {!compact && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-white">
                  {APP_CONFIG.appName}
                </p>
                <p className="truncate text-[11px] font-medium text-slate-400">
                  {APP_CONFIG.portalName}
                </p>
              </div>
            )}
          </NavLink>

          {mobileView ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
              title={compact ? "Expand sidebar" : "Collapse sidebar"}
              className={cn(
                "hidden rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:inline-flex",
                compact && "sr-only",
              )}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Navigation groups */}
        <nav
          aria-label="Admin sidebar navigation"
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        >
          {ADMIN_NAV_GROUPS.map((group) => {
            const items = ADMIN_NAV_ITEMS.filter(
              (item) => item.group === group.id,
            );
            if (items.length === 0) return null;

            return (
              <div key={group.id}>
                {!compact && (
                  <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    {group.label}
                  </p>
                )}
                <ul className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <NavLink
                          to={item.path}
                          onClick={mobileView ? onCloseMobile : undefined}
                          title={compact ? item.label : undefined}
                          className={({ isActive }) =>
                            cn(
                              "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                              compact && "justify-center px-2",
                              isActive
                                ? "bg-blue-600 text-white shadow-xs"
                                : "text-slate-300 hover:bg-slate-800/80 hover:text-white",
                            )
                          }
                        >
                          <Icon
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          {!compact && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Footer collapse trigger when compact */}
        {!mobileView && compact && (
          <div className="border-t border-slate-800 p-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex w-full items-center justify-center rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-slate-800 transition-all duration-200 lg:block",
          isCollapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderNavContent(true)}
          </div>
        </div>
      )}
    </>
  );
}

