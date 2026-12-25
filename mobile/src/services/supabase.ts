import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../constants/env";

function createSupabaseClient(): SupabaseClient | null {
  const { supabaseAnonKey, supabaseUrl } = env;

  if (!supabaseAnonKey || !/^https?:\/\//.test(supabaseUrl ?? "")) {
    return null;
  }

  return createClient(supabaseUrl as string, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: false,
      persistSession: true,
      storage: AsyncStorage
    }
  });
}

/** Null until mobile/.env holds the project URL and the anon key. */
export const supabase = createSupabaseClient();
