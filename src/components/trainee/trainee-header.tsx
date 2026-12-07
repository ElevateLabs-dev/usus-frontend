"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut, Menu, User } from "lucide-react";
import { useRouter } from "next/navigation";

import { UsusLogo } from "@/components/brand/usus-logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { NotificationBell } from "@/components/notifications/notification-bell";

import { logout } from "@/services/auth-service";
import { useAuthUser } from "@/hooks/use-auth-user";
import {
  AVATAR_CHANGED_EVENT,
  getMyProfile,
} from "@/services/profile-service";

interface TraineeHeaderProps {
  onMenuClick?: () => void;
}

const DEFAULT_AVATAR = "/avatar/usus-avatar.avif";

export function TraineeHeader({
  onMenuClick,
}: TraineeHeaderProps) {
  const router = useRouter();
  const user = useAuthUser();

  const [profilePicture, setProfilePicture] = useState("");
  const [companyLogo, setCompanyLogo] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [logoError, setLogoError] = useState(false);

  // The saved picture from the profile, updated when it changes.
  useEffect(() => {
    let cancelled = false;

    getMyProfile()
      .then((profile) => {
        if (!cancelled) {
          setProfilePicture(profile.avatar_url ?? "");
          setCompanyLogo(profile.organization_logo_url ?? "");
          setCompanyName(profile.organization_name ?? "");
        }
      })
      .catch(() => {
        // Keep the default picture.
      });

    function handleChange(event: Event) {
      const url = (event as CustomEvent<string | null>).detail;
      setProfilePicture(url ?? "");
    }

    window.addEventListener(AVATAR_CHANGED_EVENT, handleChange);

    return () => {
      cancelled = true;
      window.removeEventListener(AVATAR_CHANGED_EVENT, handleChange);
    };
  }, []);

  const displayEmail = user?.email ?? "Loading...";

  const displayRole =
    user?.role === "trainee"
      ? "Trainee"
      : user?.role === "company_admin"
        ? "Company Admin"
        : user?.role === "platform_admin"
          ? "Platform Admin"
          : user?.role === "manager"
            ? "Manager"
            : "User";


  function handleLogout() {
    logout();
    router.replace("/login");
  }

  const avatarSrc = profilePicture || DEFAULT_AVATAR;

  return (
    <>
      <header
        className="
          fixed inset-x-0 top-0 z-50
          h-[72px] border-b
          border-[var(--usus-border)]
          bg-[var(--usus-header)]
          transition-colors duration-200
          md:h-[90px]
        "
      >
        <div
          className="
            flex h-full items-center justify-between
            px-3 sm:px-6 lg:px-8
          "
        >
          {/* LOGO: the company's own, or Usus */}
          <div className="flex shrink-0 items-center">
            {companyLogo && !logoError ? (
              <Image
                src={companyLogo}
                alt={`${companyName || "Company"} logo`}
                width={150}
                height={48}
                unoptimized
                onError={() => setLogoError(true)}
                className="h-10 w-auto max-w-[150px] object-contain md:h-12"
              />
            ) : (
              <UsusLogo />
            )}
          </div>

          {/* RIGHT CONTROLS */}
          <div className="flex items-center gap-2 sm:gap-5">
            <NotificationBell />

            {/* THEME TOGGLE */}
            <div className="hidden md:block">
              <ThemeToggle />
            </div>

            {/* MOBILE MENU */}
            <button
              type="button"
              onClick={onMenuClick}
              aria-label="Open navigation menu"
              className="
                flex h-10 w-10 cursor-pointer
                items-center justify-center rounded-xl
                text-[var(--usus-text-muted)]
                transition-colors duration-200
                hover:bg-[var(--usus-sidebar-hover)]
                hover:text-[var(--usus-text)]
                focus:outline-none focus:ring-2
                focus:ring-[var(--usus-primary)]
                md:hidden
              "
            >
              <Menu size={22} strokeWidth={1.9} />
            </button>

            {/* USER MENU */}
            <div className="group relative">
              <button
                type="button"
                aria-label="Open user menu"
                className="
                  flex cursor-pointer flex-col
                  items-center justify-center rounded-xl
                  px-1 py-1 transition-all duration-200
                  hover:bg-[var(--usus-sidebar-hover)]
                  focus:outline-none focus:ring-2
                  focus:ring-[var(--usus-primary)]
                  md:px-3
                "
              >
                {/* HEADER AVATAR */}
                <div
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    overflow-hidden rounded-full
                    border border-[var(--usus-border-soft)]
                    bg-[var(--usus-primary)]
                    text-sm font-bold text-[var(--usus-on-primary)]
                    transition-all duration-200
                    md:group-hover:ring-2
                    md:group-hover:ring-[var(--usus-primary)]
                  "
                >
                  <Image
                    src={avatarSrc}
                    alt="Profile picture"
                    width={36}
                    height={36}
                    unoptimized
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>

                {/* EMAIL */}
                <p
                  className="
                    mt-1 hidden max-w-[190px] truncate
                    text-center text-xs font-semibold
                    leading-tight text-[var(--usus-text)]
                    md:block
                  "
                >
                  {displayEmail}
                </p>

                {/* ROLE */}
                <p
                  className="
                    hidden text-center text-[10px]
                    font-normal leading-tight
                    text-[var(--usus-text-muted)]
                    md:block
                  "
                >
                  {displayRole}
                </p>
              </button>

              {/* DROPDOWN */}
              <div
                className="
                  invisible absolute right-0 top-full mt-2
                  w-60 translate-y-1 rounded-xl border
                  border-[var(--usus-border)]
                  bg-[var(--usus-surface)] p-2
                  opacity-0 shadow-[var(--usus-shadow)]
                  transition-all duration-150
                  group-hover:visible group-hover:translate-y-0
                  group-hover:opacity-100
                  group-focus-within:visible
                  group-focus-within:translate-y-0
                  group-focus-within:opacity-100
                "
              >
                {/* ACCOUNT INFORMATION */}
                <div
                  className="
                    border-b border-[var(--usus-border-soft)]
                    px-3 py-3
                  "
                >
                  <div className="flex items-center gap-3">
                    {/* DROPDOWN AVATAR */}
                    <div
                      className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        overflow-hidden rounded-full
                        border border-[var(--usus-border-soft)]
                        bg-[var(--usus-primary)]
                        text-xs font-bold text-[var(--usus-on-primary)]
                      "
                    >
                      <Image
                        src={avatarSrc}
                        alt="Profile picture"
                        width={36}
                        height={36}
                        unoptimized
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <p
                        className="
                          truncate text-sm font-semibold
                          text-[var(--usus-text)]
                        "
                      >
                        {displayEmail}
                      </p>

                      <p
                        className="
                          mt-0.5 text-xs
                          text-[var(--usus-text-muted)]
                        "
                      >
                        {displayRole}
                      </p>
                    </div>
                  </div>
                </div>

                {/* PROFILE */}
                <Link
                  href="/profile"
                  className="
                    mt-1 flex w-full items-center gap-2
                    rounded-lg px-3 py-2.5 text-sm
                    text-[var(--usus-text-muted)]
                    transition hover:bg-[var(--usus-sidebar-hover)]
                    hover:text-[var(--usus-text)]
                  "
                >
                  <User size={16} />
                  Profile
                </Link>

                {/* LOGOUT */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    flex w-full items-center gap-2
                    rounded-lg px-3 py-2.5 text-left
                    text-sm text-[var(--usus-danger)]
                    transition hover:bg-[var(--usus-sidebar-hover)]
                  "
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}