// components/nav.tsx — shared navigation config + small brand pieces
export const NAV_ITEMS = [
  { href: "/profile", label: "Home", match: ["/profile"] },
  { href: "/learn-yoga", label: "Learn", match: ["/learn-yoga", "/learn-moves", "/test-move", "/pose-studio"] },
  { href: "/badges", label: "Progress", match: ["/badges"] },
] as const;

export function isActive(pathname: string | null, match: readonly string[]) {
  if (!pathname) return false;
  return match.some((m) => pathname === m || pathname.startsWith(m + "/"));
}

/** Login page, where app chrome (tab bar, centre nav) is hidden */
export function isLoginRoute(pathname: string | null) {
  return pathname === "/" || pathname === "";
}

/** Lesson routes: full-bleed camera stage */
export function isLessonRoute(pathname: string | null) {
  if (!pathname) return false;
  return (
    /^\/learn-(yoga|moves)\/[^/]+/.test(pathname) || pathname.startsWith("/test-move")
  );
}

export function NavIcon({ label }: { label: string }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (label === "Home")
    return (
      <svg {...common}>
        <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
      </svg>
    );
  if (label === "Learn")
    return (
      <svg {...common}>
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v6m-5-3 5 2 5-2m-5 3-3 6m3-6 3 6" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="12" cy="9" r="6" />
      <path d="m8.5 14-1.5 7 5-3 5 3-1.5-7" />
    </svg>
  );
}
