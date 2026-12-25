import type { Session } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AppState, Platform } from "react-native";
import { setAuthToken, setUnauthorizedHandler } from "../services/apiClient";
import { logout } from "../services/authService";
import { queryClient } from "../services/queryClient";
import { supabase } from "../services/supabase";

type AuthSession = {
  /** "loading" until the session saved on the device has been read. */
  status: "loading" | "signedOut" | "signedIn";
  session: Session | null;
  /** True when the API refused the session and the user was sent to login. */
  hasExpired: boolean;
};

const signedOut: AuthSession = {
  hasExpired: false,
  session: null,
  status: "signedOut"
};

const AuthSessionContext = createContext<AuthSession>(signedOut);

export function useAuthSession(): AuthSession {
  return useContext(AuthSessionContext);
}

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<AuthSession>(
    supabase ? { ...signedOut, status: "loading" } : signedOut
  );

  useEffect(() => {
    if (!supabase) {
      return undefined;
    }

    const { auth } = supabase;
    let userId: string | null = null;
    let wasRefused = false;

    // Runs for the saved session, sign in, sign out and every token refresh.
    const { data } = auth.onAuthStateChange((_event, session) => {
      const nextUserId = session?.user.id ?? null;

      setAuthToken(session?.access_token ?? null);

      if (userId !== nextUserId) {
        // One account must never see data cached for another.
        queryClient.clear();
        userId = nextUserId;
      }

      if (session) {
        wasRefused = false;
        setValue({ hasExpired: false, session, status: "signedIn" });
      } else {
        setValue({ ...signedOut, hasExpired: wasRefused });
      }
    });

    setUnauthorizedHandler(() => {
      wasRefused = true;
      void logout().catch(() => {
        // Without a connection the session stays; the next 401 tries again.
        wasRefused = false;
      });
    });

    return () => {
      data.subscription.unsubscribe();
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    if (!supabase || Platform.OS === "web") {
      return undefined;
    }

    // Timers stop in the background, so refresh only while the app is open.
    const { auth } = supabase;
    const subscription = AppState.addEventListener("change", (state) => {
      void (state === "active" ? auth.startAutoRefresh() : auth.stopAutoRefresh());
    });

    return () => subscription.remove();
  }, []);

  return (
    <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>
  );
}
