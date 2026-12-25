import { isAuthError } from "@supabase/supabase-js";
import { supabase } from "./supabase";

type LoginWithEmailInput = {
  email: string;
  password: string;
};

type RegisterWithEmailInput = LoginWithEmailInput & {
  fullName: string;
};

type RegisterResult = {
  /** True when Supabase waits for the user to open the confirmation email. */
  needsEmailConfirmation: boolean;
};

const messagesByCode: Record<string, string> = {
  email_address_invalid: "Enter a valid email address.",
  email_exists: "An account with this email already exists.",
  email_not_confirmed: "Confirm your email address first, then sign in.",
  invalid_credentials: "Email or password is incorrect.",
  over_email_send_rate_limit: "Too many emails were sent. Please wait and try again.",
  over_request_rate_limit: "Too many attempts. Please wait and try again.",
  user_already_exists: "An account with this email already exists."
};

/** An error whose message can be shown to the user as it is. */
export class AuthServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthServiceError";
  }
}

function toServiceError(error: unknown): AuthServiceError {
  if (!isAuthError(error)) {
    return new AuthServiceError("Something went wrong. Please try again.");
  }

  if (error.name === "AuthRetryableFetchError") {
    return new AuthServiceError(
      "Could not reach the server. Check your internet connection and try again."
    );
  }

  // Password rules are set in Supabase, so its own message lists them.
  return new AuthServiceError(messagesByCode[error.code ?? ""] ?? error.message);
}

function getAuth() {
  if (!supabase) {
    throw new AuthServiceError(
      "Sign in is not set up yet. Add the Supabase values to mobile/.env."
    );
  }

  return supabase.auth;
}

export async function loginWithEmail(input: LoginWithEmailInput): Promise<void> {
  const { error } = await getAuth().signInWithPassword(input);

  if (error) {
    throw toServiceError(error);
  }
}

export async function registerWithEmail({
  email,
  fullName,
  password
}: RegisterWithEmailInput): Promise<RegisterResult> {
  const { data, error } = await getAuth().signUp({
    email,
    options: { data: { full_name: fullName } },
    password
  });

  if (error) {
    throw toServiceError(error);
  }

  return { needsEmailConfirmation: data.session === null };
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await getAuth().resetPasswordForEmail(email);

  if (error) {
    throw toServiceError(error);
  }
}

/** Ends the session on this device only. */
export async function logout(): Promise<void> {
  const { error } = await getAuth().signOut({ scope: "local" });

  if (error) {
    throw toServiceError(error);
  }
}

export function getAuthErrorMessage(error: unknown): string {
  return error instanceof AuthServiceError
    ? error.message
    : "Something went wrong. Please try again.";
}
