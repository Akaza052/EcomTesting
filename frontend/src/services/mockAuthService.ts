import type {
  AdminNotification,
  AdminUser,
  AuthSession,
  LoginCredentials,
} from "@/types/auth.types";
import { delay } from "@/utils/async";

interface MockAdminAccount {
  password: string;
  user: AdminUser;
}

const MOCK_ADMIN_ACCOUNTS: MockAdminAccount[] = [
  {
    password: "Admin@123",
    user: {
      id: "adm_01",
      name: "Aarav Menon",
      email: "admin@zecser.com",
      role: "Super Admin",
      department: "Platform Administration",
      lastLoginAt: "Today, 09:42 AM",
    },
  },
  {
    password: "Admin@123",
    user: {
      id: "adm_02",
      name: "Priya Nair",
      email: "operations@zecser.com",
      role: "Operations Manager",
      department: "Commerce Operations",
      lastLoginAt: "Yesterday, 06:15 PM",
    },
  },
];

export const DEMO_CREDENTIALS_HINT = {
  email: "admin@zecser.com",
  password: "Admin@123",
} as const;

export class MockAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MockAuthError";
  }
}

/**
 * Authenticates an admin user purely on the frontend using mock accounts.
 */
export async function loginAdminMock(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  await delay(650);

  const normalizedEmail = credentials.email.trim().toLowerCase();
  const matched = MOCK_ADMIN_ACCOUNTS.find(
    (account) =>
      account.user.email.toLowerCase() === normalizedEmail &&
      account.password === credentials.password,
  );

  if (!matched) {
    throw new MockAuthError(
      "Invalid email or password. Please verify your admin credentials and try again.",
    );
  }

  const expiresInHours = credentials.rememberMe ? 24 * 7 : 8;
  const expiresAt = new Date(
    Date.now() + expiresInHours * 60 * 60 * 1000,
  ).toISOString();

  return {
    user: matched.user,
    token: `mock-admin-jwt-${matched.user.id}-${Date.now()}`,
    expiresAt,
    rememberMe: credentials.rememberMe,
  };
}

/**
 * Simulates a password reset email request on the frontend.
 */
export async function requestPasswordResetMock(email: string): Promise<{
  email: string;
  message: string;
}> {
  await delay(550);
  const normalized = email.trim().toLowerCase();
  return {
    email: normalized,
    message: `If an admin account is registered for ${normalized}, password reset instructions have been sent.`,
  };
}

export const INITIAL_ADMIN_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "notif_1",
    title: "Low stock alert",
    description: "4 SKUs in Electronics dropped below reorder threshold.",
    timestamp: "12m ago",
    read: false,
    severity: "warning",
  },
  {
    id: "notif_2",
    title: "New order batch synced",
    description: "18 storefront orders queued for fulfillment review.",
    timestamp: "45m ago",
    read: false,
    severity: "info",
  },
  {
    id: "notif_3",
    title: "Security audit complete",
    description: "RBAC role verification passed with no anomalies.",
    timestamp: "3h ago",
    read: true,
    severity: "success",
  },
];

