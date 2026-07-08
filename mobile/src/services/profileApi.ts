import { apiClient, type ApiRequestOptions } from "./apiClient";
import type { Profile, UpdateProfileInput } from "../types/api";

const PROFILE_PATH = "/profile";

export function getProfile(options?: ApiRequestOptions): Promise<Profile> {
  return apiClient.get<Profile>(PROFILE_PATH, undefined, options);
}

export function updateProfile(
  input: UpdateProfileInput,
  options?: ApiRequestOptions
): Promise<Profile> {
  return apiClient.patch<Profile, UpdateProfileInput>(
    PROFILE_PATH,
    input,
    options
  );
}
