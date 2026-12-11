import type { LucideIcon } from "lucide-react";

export type NavGroupId =
  | "overview"
  | "catalogue"
  | "operations"
  | "marketing"
  | "administration";

export interface AdminNavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  group: NavGroupId;
  description: string;
  badge?: string;
}

export interface AdminNavGroup {
  id: NavGroupId;
  label: string;
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

