import { env } from "@/app/config/env";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function api<T>(path: string, method = "GET", body?: unknown, headers?: Record<string, string>): Promise<T> {
  if (env.useMockApi) {
    const { mockRequest } = await import("./mock/mock-api");
    return mockRequest<T>(path, method, body, headers);
  }
  let res: Response;
  try {
    res = await fetch(env.apiUrl + path, {
      method,
      credentials: "include",
      headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("We couldn't reach the server. Check your connection and try again.", 0);
  }
  if (!res.ok) {
    // The API returns { error: { code, message } }.
    const data = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
    throw new ApiError(data?.error?.message ?? "Something went wrong. Please try again.", res.status, data?.error?.code);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

