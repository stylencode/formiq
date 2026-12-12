// components/TabBar.tsx — fixed bottom tab bar, mobile only
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, NavIcon, isActive, isLessonRoute, isLoginRoute } from "./nav";

export default function TabBar() {
  const pathname = usePathname();
  if (isLoginRoute(pathname) || isLessonRoute(pathname)) return null;

  return (
    <>
      {/* spacer so the fixed bar never covers page content */}
      <div aria-hidden="true" className="md:hidden h-[calc(4.5rem+env(safe-area-inset-bottom))]" />
      <nav
        aria-label="Primary"
        className="md:hidden fixed z-50 inset-x-0 bottom-0 bg-bg border-t border-border pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="grid grid-cols-3">
          {NAV_ITEMS.map(({ href, label, match }) => {
            const active = isActive(pathname, match);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`h-16 flex flex-col items-center justify-center gap-1 text-[12px] font-medium transition-colors ${
                    active ? "text-text" : "text-text-muted"
                  }`}
                >
                  <NavIcon label={label} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
