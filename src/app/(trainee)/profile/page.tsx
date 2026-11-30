"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Mail,
  User,
  LogOut,
} from "lucide-react";

import ProfilePictureUpload from "@/components/profile-picture/profile-picture-upload";

import { PageSkeleton } from "@/components/ui/skeleton";

import {
  getMyProfile,
  uploadAvatar,
} from "@/services/profile-service";

import { logout } from "@/services/auth-service";

import { useAuthUser } from "@/hooks/use-auth-user";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthUser();

  const [avatarUrl, setAvatarUrl] = useState<
    string | null | undefined
  >(undefined);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const profile = await getMyProfile();

        if (!cancelled) {
          setAvatarUrl(profile.avatar_url ?? null);
        }
      } catch {
        if (!cancelled) {
          setAvatarUrl(null);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  async function saveAvatar(file: File): Promise<string> {
    const profile = await uploadAvatar(file);

    if (!profile.avatar_url) {
      throw new Error("The picture could not be saved.");
    }

    setAvatarUrl(profile.avatar_url);

    return profile.avatar_url;
  }

  function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    logout();

    router.replace("/login");
  }

  // Wait for the authenticated user.
  if (!user) {
    return (
      <main className="min-h-screen bg-[var(--usus-background)] px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <PageSkeleton />
        </div>
      </main>
    );
  }

  const displayRole = user.role
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <main className="min-h-screen bg-[var(--usus-background)] px-6 py-8 text-[var(--usus-text)]">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Link
            href="/dashboard"
            aria-label="Back to dashboard"
            className="
              flex h-9 w-9 items-center justify-center
              rounded-full
              text-[var(--usus-text-muted)]
              transition
              hover:bg-[var(--usus-accent-subtle)]
              hover:text-[var(--usus-text)]
            "
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-2xl font-bold">
              Profile
            </h1>

            <p className="mt-1 text-sm text-[var(--usus-text-muted)]">
              Manage your USUS profile.
            </p>
          </div>
        </div>

        {/* Profile card */}
        <section
          className="
            rounded-[var(--usus-radius)]
            border border-[var(--usus-border)]
            bg-[var(--usus-surface)]
            p-6
            shadow-[var(--usus-shadow)]
          "
        >

          {/* Avatar and user details */}
          <div className="flex flex-col items-center border-b border-[var(--usus-border)] pb-7">

            {avatarUrl === undefined ? (
              <div
                className="
                  h-28 w-28 animate-pulse
                  rounded-full
                  bg-[var(--usus-accent-subtle)]
                "
                aria-label="Loading profile picture"
              />
            ) : (
              <ProfilePictureUpload
                initialAvatarUrl={avatarUrl ?? undefined}
                onSave={saveAvatar}
              />
            )}

            <h2 className="mt-4 max-w-full truncate text-center text-xl font-bold text-[var(--usus-text)]">
              {user.email}
            </h2>

            <span
              className="
                mt-2 rounded-full
                bg-[var(--usus-accent-subtle)]
                px-3 py-1
                text-xs font-medium
                text-[var(--usus-text)]
              "
            >
              {displayRole}
            </span>
          </div>

          {/* Account information */}
          <div className="mt-7 space-y-5">

            {/* Email */}
            <div className="flex items-center gap-4">
              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-lg
                  bg-[var(--usus-accent-subtle)]
                  text-[var(--usus-text)]
                "
              >
                <Mail size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[var(--usus-text-muted)]">
                  Email
                </p>

                <p className="mt-1 truncate font-medium text-[var(--usus-text)]">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Role */}
            <div className="flex items-center gap-4">
              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-lg
                  bg-[var(--usus-accent-subtle)]
                  text-[var(--usus-text)]
                "
              >
                <User size={17} />
              </div>

              <div>
                <p className="text-xs text-[var(--usus-text-muted)]">
                  Role
                </p>

                <p className="mt-1 font-medium text-[var(--usus-text)]">
                  {displayRole}
                </p>
              </div>
            </div>
          </div>

          {/* Logout */}
          <div className="mt-8 border-t border-[var(--usus-border)] pt-6">
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="
                flex w-full items-center justify-center gap-2
                rounded-xl
                border border-[var(--usus-border)]
                px-4 py-3
                text-sm font-medium
                text-[var(--usus-danger)]
                transition
                hover:bg-[var(--usus-accent-subtle)]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              <LogOut size={17} />

              {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}