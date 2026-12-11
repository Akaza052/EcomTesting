export type AdminRole = "Super Admin" | "Operations Manager";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  department: string;
  lastLoginAt: string;
}

export interface AuthSession {
  user: AdminUser;
  token: string;
  expiresAt: string;
  rememberMe: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AdminNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  severity: "info" | "warning" | "success";
}

