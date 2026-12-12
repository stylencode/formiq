// components/Header.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";
import ThemeToggle from "./ThemeToggle";
import { NAV_ITEMS, isActive, isLessonRoute, isLoginRoute } from "./nav";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  // create once, in the browser only: during static prerender the Supabase
  // env vars may be absent, and creating the client there would fail the build
  const supabase = useMemo(
    () => (typeof window === "undefined" ? null : createClient()),
    []
  );
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;

    // 1) fetch current user once
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (mounted) setUser(user);
    })();

    // 2) subscribe to future auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // close the avatar menu on outside click / route change
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);
  useEffect(() => setMenuOpen(false), [pathname]);

  const handleLogout = async () => {
    await supabase?.auth.signOut();
    router.push("/");
  };

  const onLogin = isLoginRoute(pathname);
  const inLesson = isLessonRoute(pathname);
  const displayName =
    (user?.user_metadata?.user_name as string | undefined) || user?.email || "";
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <header
      className={`sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur ${
        inLesson ? "hidden md:block" : ""
      }`}
    >
      <div className="mx-auto max-w-6xl px-5 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href={user ? "/profile" : "/"}
          className="flex items-center min-h-11 text-lg font-semibold tracking-tight"
        >
          FormIQ
        </Link>

        {!onLogin && (
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ href, label, match }) => {
              const active = isActive(pathname, match);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`h-10 px-4 inline-flex items-center rounded-lg text-[15px] font-medium transition-colors ${
                    active
                      ? "bg-surface text-text"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-1 md:gap-2">
          <span className="md:hidden"><ThemeToggle compact /></span>
          <span className="hidden md:inline-flex"><ThemeToggle /></span>
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Account menu"
                className="size-11 rounded-full bg-surface-2 text-text font-semibold text-[15px] inline-flex items-center justify-center hover:bg-border transition-colors"
              >
                {initial}
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 card p-1.5 shadow-lg shadow-black/5 animate-fade-up"
                >
                  <div className="px-3 py-2.5 border-b border-border mb-1">
                    <p className="caption eyebrow">Signed in as</p>
                    <p className="text-sm font-medium truncate">{displayName}</p>
                  </div>
                  <Link
                    role="menuitem"
                    href="/profile"
                    className="flex items-center h-11 px-3 rounded-lg text-sm hover:bg-surface"
                  >
                    Profile
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left flex items-center h-11 px-3 rounded-lg text-sm text-danger hover:bg-surface"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            !onLogin && (
              <Link href="/" className="btn btn-secondary text-sm">
                Sign in
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}
