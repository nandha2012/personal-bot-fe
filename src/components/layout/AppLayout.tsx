import { useState, useEffect, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { cls, variants } from "@/theme";
import { getCurrentUser, logout } from "@/services/auth.api";
import type { AuthUser } from "@/services/auth.api";

/* ── Icons ────────────────────────────────────────────────────────── */

function IconDrive() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="15"
      height="15"
    >
      <path d="M22 12H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="15"
      height="15"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function IconLogout() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="13"
      height="13"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}

/* ── Nav config ───────────────────────────────────────────────────── */

const NAV = [
  { label: "Drive", path: "/drive", icon: <IconDrive /> },
  // { label: "Gmail", path: "/gmail", icon: <IconGmail /> },
  { label: "Chat", path: "/chat", icon: <IconChat /> },
];

const PAGE_TITLE: Record<string, string> = {
  "/drive": "My Drive",
  "/gmail": "Gmail",
  "/chat": "Chat",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/* ── Component ────────────────────────────────────────────────────── */

export default function AppLayout({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => {});
  }, []);

  const title = PAGE_TITLE[location.pathname] ?? "Personal Bot";

  return (
    <div className={cn("flex h-full overflow-hidden", cls.bg.page)}>
      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <aside
        className={cn(
          "flex flex-col shrink-0 border-r",
          cls.w.sidebar,
          cls.bg.page,
          cls.border.base,
        )}
      >
        {/* Brand */}
        <div
          className={cn(
            "flex items-center gap-2 h-12 shrink-0 border-b",
            cls.px.cell,
            cls.border.base,
          )}
        >
          <div
            className={cn(
              "w-6 h-6 flex items-center justify-center shrink-0",
              cls.bg.brand,
              cls.radius.sm,
            )}
          >
            <svg viewBox="0 0 24 24" fill="white" width="12" height="12">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span
            className={cn(
              cls.size.sm,
              cls.weight.medium,
              cls.text.primary,
              "tracking-tight",
            )}
          >
            Personal Bot
          </span>
        </div>

        {/* Nav */}
        <nav className={cn("flex-1 py-3 space-y-0.5", cls.px.sidebar)}>
          <p className={cn("px-2 mb-2", variants.sectionLabel)}>Navigation</p>

          {NAV.map(({ label, path, icon }) => {
            const active = location.pathname === path;
            return (
              <button
                key={path}
                type="button"
                onClick={() => navigate(path)}
                className={cn(
                  variants.navItem.base,
                  active ? variants.navItem.active : variants.navItem.inactive,
                )}
              >
                <span
                  className={cn(
                    "shrink-0",
                    active ? cls.text.secondary : cls.text.muted,
                  )}
                >
                  {icon}
                </span>
                {label}
              </button>
            );
          })}
        </nav>

        {/* Profile */}
        <div
          className={cn(
            "shrink-0 py-3 border-t",
            cls.px.sidebar,
            cls.border.base,
          )}
        >
          {user ? (
            <div
              className={cn(
                "group flex items-center gap-2.5 px-2 py-2 cursor-default",
                cls.radius.sm,
                cls.transition,
                `hover:${cls.bg.hover}`,
              )}
            >
              <div className={cn("w-7 h-7 text-[10px]", variants.avatar)}>
                {getInitials(user.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "truncate leading-tight",
                    cls.size.xs,
                    cls.weight.medium,
                    cls.text.primary,
                  )}
                >
                  {user.name}
                </p>
              </div>
              <button
                type="button"
                title="Logout"
                onClick={() => void logout()}
                className={cn(
                  "shrink-0 opacity-0 group-hover:opacity-100 p-1",
                  cls.radius.sm,
                  cls.transition,
                  "hover:bg-gray-200",
                  cls.text.muted,
                  "hover:text-gray-700",
                )}
              >
                <IconLogout />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 px-2 py-2">
              <div
                className={cn(
                  "w-7 h-7 rounded-full animate-pulse shrink-0",
                  cls.bg.skeleton,
                )}
              />
              <div className="flex-1 space-y-1.5">
                <div
                  className={cn(
                    "h-2.5 rounded animate-pulse w-3/4",
                    cls.bg.skeleton,
                  )}
                />
                <div
                  className={cn(
                    "h-2 rounded animate-pulse w-full",
                    cls.bg.skeleton,
                  )}
                />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main ──────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <header
          className={cn(
            "flex items-center shrink-0 border-b",
            cls.h.header,
            cls.px.page,
            cls.bg.page,
            cls.border.base,
          )}
        >
          <span
            className={cn(cls.size.sm, cls.weight.medium, cls.text.primary)}
          >
            {title}
          </span>
        </header>

        {/* Content */}
        <main className={cn("flex-1 overflow-y-auto", cls.bg.page)}>
          {children}
        </main>
      </div>
    </div>
  );
}
