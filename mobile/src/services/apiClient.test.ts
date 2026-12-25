import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  apiClient,
  setAuthToken,
  setUnauthorizedHandler
} from "./apiClient";

function mockResponse(status: number, body: unknown) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  vi.stubGlobal("fetch", vi.fn(async () => new Response(text, { status })));
}

async function getError(): Promise<ApiError> {
  const error: unknown = await apiClient
    .get("/expenses")
    .catch((reason: unknown) => reason);

  if (!(error instanceof ApiError)) {
    throw new Error("Expected the request to fail with an ApiError");
  }

  return error;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  setAuthToken(null);
  setUnauthorizedHandler(null);
});

describe("apiClient", () => {
  it("returns the JSON body on success", async () => {
    mockResponse(200, { items: [] });
    await expect(apiClient.get("/expenses")).resolves.toEqual({ items: [] });
  });

  it("names the fields FastAPI refused", async () => {
    mockResponse(422, {
      detail: [
        { loc: ["body", "amount"], msg: "Input should be greater than 0", type: "greater_than" },
        { loc: ["body", "expense_date"], msg: "Field required", type: "missing" }
      ]
    });

    const error = await getError();
    expect(error.status).toBe(422);
    expect(error.message).toBe(
      "Şu alanları kontrol et: Tutar, Tarih."
    );
  });

  it("translates a missing record and keeps the original answer", async () => {
    mockResponse(404, { detail: "Expense not found" });

    const error = await getError();
    expect(error.message).toBe("Kayıt bulunamadı. Silinmiş olabilir.");
    expect(error.body).toEqual({ detail: "Expense not found" });
  });

  it("explains a server error that is not JSON", async () => {
    mockResponse(502, "<html>Bad Gateway</html>");

    const error = await getError();
    expect(error.status).toBe(502);
    expect(error.message).toContain("Sunucu");
  });

  it("explains a lost connection", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    const error = await getError();
    expect(error.status).toBe(0);
    expect(error.message).toContain("İnternet bağlantını");
  });

  it("gives up when the server does not answer in time", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener("abort", () => reject(new Error("aborted")));
          })
      )
    );

    const pending = getError();
    await vi.advanceTimersByTimeAsync(15_000);

    const error = await pending;
    expect(error.status).toBe(0);
    expect(error.message).toContain("çok geç");
  });

  it("reports a refused token, but not one replaced in the meantime", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    setAuthToken("current");
    mockResponse(401, { detail: "Not authenticated" });

    await getError();
    expect(handler).toHaveBeenCalledTimes(1);

    const pending = getError();
    setAuthToken("refreshed");
    await pending;
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
