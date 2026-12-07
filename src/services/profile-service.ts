import { apiClient } from "@/services/api-client";

import type { OrgUser } from "@/services/users-service";

/** Your own profile, with your organisation's branding. */
export interface MyProfile extends OrgUser {
  /** Null for platform admins */
  organization_name: string | null;
  /** The company's logo; null to show the Usus logo */
  organization_logo_url: string | null;
}

/**
 * The signed-in user's profile.
 */
export async function getMyProfile(): Promise<MyProfile> {
  return apiClient<MyProfile>("/users/me");
}

/**
 * Change the signed-in user's name.
 */
export async function updateMyName(
  fullName: string,
): Promise<OrgUser> {
  return apiClient<OrgUser>("/users/me", {
    method: "PATCH",
    body: JSON.stringify({
      full_name: fullName,
    }),
  });
}

/** Fired on window when the signed-in user's picture changes. */
export const AVATAR_CHANGED_EVENT = "profile-picture-updated";

/**
 * Upload a new profile picture (JPEG, PNG or WebP,
 * up to 2 MB). Returns the updated profile.
 */
export async function uploadAvatar(file: File): Promise<OrgUser> {
  const body = new FormData();
  body.append("file", file);

  const profile = await apiClient<OrgUser>("/users/me/avatar", {
    method: "PUT",
    body,
  });

  window.dispatchEvent(
    new CustomEvent(AVATAR_CHANGED_EVENT, {
      detail: profile.avatar_url,
    }),
  );

  return profile;
}
