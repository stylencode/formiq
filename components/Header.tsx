// components/Header.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []); // create once
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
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

  const links = [
    { href: "/profile", label: "Profile" },
    { href: "/learn-moves", label: "Moves" },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <header className="border-b bg-white/70 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold">
          FormIQ
        </Link>

        {user && (
          <nav className="flex items-center gap-4">
            {links.map(({ href, label }) => {
              const active =
                pathname === href ||
                (href !== "/" && pathname?.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`text-sm px-2 py-1 rounded ${
                    active
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="text-sm px-2 py-1 rounded hover:bg-gray-300"
            >
              Log out
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
