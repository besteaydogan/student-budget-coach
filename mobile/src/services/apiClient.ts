import { env } from "../constants/env";

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

type QueryValue = string | number | boolean | null | undefined;

export type ApiQueryParams = Record<string, QueryValue>;

export type ApiRequestOptions = {
  token?: string;
  headers?: Record<string, string>;
};

type ApiRequestConfig = ApiRequestOptions & {
  method?: HttpMethod;
  query?: ApiQueryParams;
  body?: unknown;
};

const REQUEST_TIMEOUT_MS = 15_000;

type ApiErrorBody = {
  detail?: unknown;
  message?: unknown;
  [key: string]: unknown;
};

let authToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

/** `status` is 0 when no answer arrived (no connection or timeout). */
export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export function getApiBaseUrl(): string {
  return env.apiBaseUrl ?? "";
}

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function clearAuthToken(): void {
  authToken = null;
}

/** Called when the API refuses the current session's token. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function buildUrl(path: string, query?: ApiQueryParams): string {
  const baseUrl = getApiBaseUrl().replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  const searchParams = new URLSearchParams();

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${url}?${queryString}` : url;
}

/** "body.expense_date" style locations become "Expense date". */
function getFieldLabel(location: unknown): string {
  const path: unknown[] = Array.isArray(location) ? location : [];
  const field = path[path.length - 1];

  if (typeof field !== "string" || path.length < 2) {
    return "";
  }

  const words = field.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function getValidationMessage(detail: unknown[]): string {
  return detail
    .map((item) => {
      const { loc, msg } = (item ?? {}) as { loc?: unknown; msg?: unknown };

      if (typeof msg !== "string") {
        return "";
      }

      const label = getFieldLabel(loc);
      return label ? `${label}: ${msg}` : msg;
    })
    .filter(Boolean)
    .join("\n");
}

function getErrorMessage(status: number, body: unknown): string {
  if (body && typeof body === "object") {
    const { detail, message } = body as ApiErrorBody;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      const validationMessage = getValidationMessage(detail);

      if (validationMessage) {
        return validationMessage;
      }
    }

    if (typeof message === "string") {
      return message;
    }
  }

  return status >= 500
    ? "The server could not complete the request. Please try again later."
    : `The request failed (${status}). Please try again.`;
}

function parseJson(response: Response, text: string): unknown {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    if (!response.ok) {
      // Proxies answer with HTML pages; the status alone picks the message.
      return text;
    }

    throw new ApiError(
      "The server sent an unexpected response. Please try again.",
      response.status,
      text
    );
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit
): Promise<{ response: Response; text: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    // Read the body here so the time limit covers it as well.
    return { response, text: await response.text() };
  } catch {
    throw new ApiError(
      controller.signal.aborted
        ? "The server took too long to respond. Please try again."
        : "Could not reach the server. Check your internet connection and try again.",
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function apiRequest<TResponse>(
  path: string,
  config: ApiRequestConfig = {}
): Promise<TResponse> {
  const { method = "GET", query, body, token, headers } = config;
  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers
  };
  const resolvedToken = token ?? authToken;

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (resolvedToken) {
    requestHeaders.Authorization = `Bearer ${resolvedToken}`;
  }

  const { response, text } = await fetchWithTimeout(buildUrl(path, query), {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  // A token refreshed while the request was on its way is not refused itself.
  if (response.status === 401 && resolvedToken && resolvedToken === authToken) {
    unauthorizedHandler?.();
  }

  const responseBody = parseJson(response, text);

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(response.status, responseBody),
      response.status,
      responseBody
    );
  }

  return responseBody as TResponse;
}

export const apiClient = {
  get: <TResponse>(
    path: string,
    query?: ApiQueryParams,
    options?: ApiRequestOptions
  ) => apiRequest<TResponse>(path, { ...options, method: "GET", query }),
  post: <TResponse, TBody = unknown>(
    path: string,
    body: TBody,
    options?: ApiRequestOptions
  ) => apiRequest<TResponse>(path, { ...options, method: "POST", body }),
  patch: <TResponse, TBody = unknown>(
    path: string,
    body: TBody,
    options?: ApiRequestOptions
  ) => apiRequest<TResponse>(path, { ...options, method: "PATCH", body }),
  put: <TResponse, TBody = unknown>(
    path: string,
    body: TBody,
    options?: ApiRequestOptions
  ) => apiRequest<TResponse>(path, { ...options, method: "PUT", body }),
  delete: <TResponse>(path: string, options?: ApiRequestOptions) =>
    apiRequest<TResponse>(path, { ...options, method: "DELETE" })
};
