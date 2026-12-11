import { env } from "@/app/config/env";

export interface ApiErrorPayload {
  message?: string;
  [key: string]: unknown;
}

export interface ApiClientResponse<T> {
  data: T;
  status: number;
}

export interface ApiRequestConfig {
  params?: object;
  headers?: Record<string, string>;
}

export class ApiClientError extends Error {
  response?: {
    status: number;
    data?: ApiErrorPayload;
  };

  constructor(
    message: string,
    response?: { status: number; data?: ApiErrorPayload },
  ) {
    super(message);
    this.name = "ApiClientError";
    this.response = response;
  }
}

export function isAxiosError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

const baseURL = import.meta.env.VITE_API_BASE_URL || env.apiUrl;

function buildUrl(path: string, params?: object): string {
  const normalizedBase = baseURL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl = `${normalizedBase}${normalizedPath}`;

  if (!params) {
    return fullUrl;
  }

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      search.set(key, String(value));
    }
  }

  const query = search.toString();
  return query ? `${fullUrl}?${query}` : fullUrl;
}

async function request<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  config?: ApiRequestConfig,
): Promise<ApiClientResponse<T>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...config?.headers,
  };

  let requestBody: BodyInit | undefined;
  if (body instanceof FormData) {
    delete headers["Content-Type"];
    requestBody = body;
  } else if (body !== undefined) {
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(buildUrl(path, config?.params), {
    method,
    headers,
    body: requestBody,
  });

  const payload =
    response.status === 204
      ? (undefined as T)
      : ((await response.json().catch(() => null)) as T);

  if (!response.ok) {
    const errorPayload =
      typeof payload === "object" && payload !== null
        ? (payload as ApiErrorPayload)
        : undefined;
    const message =
      typeof errorPayload?.message === "string"
        ? errorPayload.message
        : `Request failed with status ${response.status}`;

    throw new ApiClientError(message, {
      status: response.status,
      data: errorPayload,
    });
  }

  return {
    data: payload,
    status: response.status,
  };
}

const api = {
  get<T = unknown>(path: string, config?: ApiRequestConfig) {
    return request<T>("GET", path, undefined, config);
  },
  post<T = unknown>(path: string, body?: unknown, config?: ApiRequestConfig) {
    return request<T>("POST", path, body, config);
  },
  patch<T = unknown>(path: string, body?: unknown, config?: ApiRequestConfig) {
    return request<T>("PATCH", path, body, config);
  },
  delete<T = unknown>(path: string, config?: ApiRequestConfig) {
    return request<T>("DELETE", path, undefined, config);
  },
};

export default api;
