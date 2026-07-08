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

type ApiErrorBody = {
  detail?: unknown;
  message?: unknown;
  [key: string]: unknown;
};

let authToken: string | null = null;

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

function getErrorMessage(status: number, body: unknown): string {
  if (body && typeof body === "object") {
    const apiBody = body as ApiErrorBody;

    if (typeof apiBody.detail === "string") {
      return apiBody.detail;
    }

    if (typeof apiBody.message === "string") {
      return apiBody.message;
    }
  }

  return `API request failed with status ${status}`;
}

async function parseJsonResponse(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError("API response is not valid JSON", response.status, text);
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

  const response = await fetch(buildUrl(path, query), {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const responseBody = await parseJsonResponse(response);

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
