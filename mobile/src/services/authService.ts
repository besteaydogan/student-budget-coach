import { isAuthError } from "@supabase/supabase-js";
import { strings } from "../constants/strings";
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
  email_address_invalid: strings.authErrors.emailInvalid,
  email_exists: strings.authErrors.emailExists,
  email_not_confirmed: strings.authErrors.emailNotConfirmed,
  invalid_credentials: strings.authErrors.wrongCredentials,
  over_email_send_rate_limit: strings.authErrors.tooManyEmails,
  over_request_rate_limit: strings.authErrors.tooManyAttempts,
  user_already_exists: strings.authErrors.emailExists,
  weak_password: strings.authErrors.weakPassword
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
    return new AuthServiceError(strings.authErrors.unknown);
  }

  if (error.name === "AuthRetryableFetchError") {
    return new AuthServiceError(
      strings.authErrors.offline
    );
  }

  // Supabase writes its own messages in English, so they are not shown.
  return new AuthServiceError(
    messagesByCode[error.code ?? ""] ?? strings.authErrors.unknown
  );
}

function getAuth() {
  if (!supabase) {
    throw new AuthServiceError(
      strings.authErrors.notSetUp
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
    : strings.authErrors.unknown;
}
