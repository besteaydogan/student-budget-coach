import { env } from "../constants/env";
import { strings } from "../constants/strings";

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

/** Names the refused fields, from locations like ["body", "expense_date"]. */
function getValidationMessage(body: unknown): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  const names = (Array.isArray(detail) ? detail : []).map((item) => {
    const location = (item as { loc?: unknown } | null)?.loc;
    const field = Array.isArray(location) ? location[location.length - 1] : null;
    return strings.apiFields[String(field)];
  });
  const fields = [...new Set(names.filter(Boolean))].join(", ");

  return fields
    ? strings.apiErrors.checkFields(fields)
    : strings.apiErrors.invalid;
}

/** The API answers in English, so the status picks a Turkish message. */
function getErrorMessage(status: number, body: unknown): string {
  switch (status) {
    case 401:
      return strings.apiErrors.unauthorized;
    case 404:
      return strings.apiErrors.notFound;
    case 422:
      return getValidationMessage(body);
    default:
      return status >= 500
        ? strings.apiErrors.server
        : strings.apiErrors.failed(status);
  }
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
      strings.apiErrors.unexpected,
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
        ? strings.apiErrors.timeout
        : strings.apiErrors.offline,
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
