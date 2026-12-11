import {
  Activity,
  Bell,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { useClickOutside } from "@/hooks/useClickOutside";
import type { AdminNotification, AdminUser } from "@/types/auth.types";
import { cn } from "@/utils/cn";
import { getInitials } from "@/utils/initials";

interface TopbarProps {
  user: AdminUser;
  pageTitle: string;
  notifications: AdminNotification[];
  onMarkAllRead: () => void;
  onOpenMobileSidebar: () => void;
  onLogout: () => void;
}

export function Topbar({
  user,
  pageTitle,
  notifications,
  onMarkAllRead,
  onOpenMobileSidebar,
  onLogout,
}: TopbarProps) {
  const navigate = useNavigate();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const closeNotifications = useCallback(() => setIsNotificationsOpen(false), []);
  const closeProfile = useCallback(() => setIsProfileOpen(false), []);

  useClickOutside(notificationsRef, closeNotifications, isNotificationsOpen);
  useClickOutside(profileRef, closeProfile, isProfileOpen);

  const unreadCount = notifications.filter((item) => !item.read).length;

  function handleLogoutClick() {
    setIsProfileOpen(false);
    onLogout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      {/* Left: mobile menu trigger + active section title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: status badge, notifications, admin profile dropdown */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Badge variant="info" className="hidden sm:inline-flex">
          Mock Auth Active
        </Badge>

        {/* Notifications dropdown */}
        <div ref={notificationsRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setIsNotificationsOpen((prev) => !prev);
              setIsProfileOpen(false);
            }}
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
            aria-expanded={isNotificationsOpen}
            aria-haspopup="true"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div
              role="region"
              aria-label="Notifications panel"
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <Badge variant="info">{unreadCount} new</Badge>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Mark all read
                  </button>
                )}
              </div>

              <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                {notifications.map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "px-4 py-3 text-sm transition-colors",
                      !item.read && "bg-blue-50/40",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-slate-900">{item.title}</p>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Admin profile dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen((prev) => !prev);
              setIsNotificationsOpen(false);
            }}
            aria-expanded={isProfileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white py-1.5 pr-2.5 pl-1.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-white">
              {getInitials(user.name)}
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-xs font-semibold text-slate-900">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">{user.role}</p>
            </div>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-slate-400 transition-transform duration-150",
                isProfileOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>

          {isProfileOpen && (
            <div
              role="menu"
              aria-label="Admin profile menu"
              className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
            >
              <div className="border-b border-slate-100 px-4 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {user.name}
                </p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-blue-600"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium text-slate-700">
                    {user.role} · {user.department}
                  </span>
                </div>
              </div>

              <div className="py-1">
                <Link
                  to="/admin/settings"
                  role="menuitem"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Settings</span>
                </Link>
                <Link
                  to="/admin/activity-logs"
                  role="menuitem"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <Activity className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Activity Logs</span>
                </Link>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogoutClick}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

