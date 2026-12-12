// components/Footer.tsx
"use client";

import { usePathname } from "next/navigation";
import { isLessonRoute } from "./nav";

export default function Footer() {
  const pathname = usePathname();
  if (isLessonRoute(pathname)) return null;

  return (
    <footer className="hidden md:block border-t border-border">
      <div className="mx-auto max-w-6xl px-8 py-6 text-[13px] text-text-muted flex flex-wrap items-center justify-between gap-2">
        <p>© {new Date().getFullYear()} FormIQ</p>
        <p className="flex gap-6">
          <a className="hover:text-text transition-colors" href="/privacy">Privacy</a>
          <a className="hover:text-text transition-colors" href="/terms">Terms</a>
          <a className="hover:text-text transition-colors" href="/contact">Contact</a>
        </p>
      </div>
    </footer>
  );
}
