import { AuthApiError, AuthRetryableFetchError } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loginWithEmail, logout, registerWithEmail } from "./authService";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  signUp: vi.fn()
}));

vi.mock("./supabase", () => ({ supabase: { auth } }));

const credentials = { email: "student@example.com", password: "not-a-real-one" };

beforeEach(() => {
  vi.resetAllMocks();
});

describe("authService", () => {
  it("explains a wrong password", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: new AuthApiError("Invalid login credentials", 400, "invalid_credentials")
    });

    await expect(loginWithEmail(credentials)).rejects.toThrow(
      "E-posta veya şifre hatalı."
    );
  });

  it("explains a lost connection", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: new AuthRetryableFetchError("Failed to fetch", 0)
    });

    await expect(loginWithEmail(credentials)).rejects.toThrow("İnternet bağlantını");
  });

  it("does not show English messages from Supabase", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: new AuthApiError("Unmapped problem", 400, "some_new_code")
    });

    await expect(loginWithEmail(credentials)).rejects.toThrow(
      "Bir şeyler ters gitti. Lütfen tekrar dene."
    );
  });

  it("sends full_name and reports when the email must be confirmed", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });

    await expect(
      registerWithEmail({ ...credentials, fullName: "Test Student" })
    ).resolves.toEqual({ needsEmailConfirmation: true });
    expect(auth.signUp).toHaveBeenCalledWith({
      ...credentials,
      options: { data: { full_name: "Test Student" } }
    });
  });

  it("signs out of this device only", async () => {
    auth.signOut.mockResolvedValue({ error: null });

    await logout();
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });
});
