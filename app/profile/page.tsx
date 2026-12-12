// app/profile/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import {
  NOT_CONFIGURED_MSG,
  ensureProfile,
  firebaseConfigured,
  friendlyError,
  getFirebaseAuth,
  type Profile,
} from "@/utils/firebase";
import Greeting from "@/components/Greeting";

const DISCIPLINES = [
  { href: "/learn-yoga", label: "Yoga", caption: "Poses and holds" },
  { href: "/learn-kungfu", label: "KungFu", caption: "Stances and forms" },
  { href: "/learn-breakin", label: "Breakin'", caption: "Freezes and power moves" },
];

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState(firebaseConfigured ? "" : NOT_CONFIGURED_MSG);

  // wait for auth state; signed out -> login. Then read or create profiles/{uid}.
  useEffect(() => {
    if (!firebaseConfigured) return;
    return onAuthStateChanged(getFirebaseAuth(), async (user) => {
      if (!user) {
        router.replace("/");
        return;
      }
      try {
        const p = await ensureProfile(user.uid, user.displayName ?? "");
        setProfile({ ...p, user_name: p.user_name || user.displayName || "" });
      } catch (err) {
        setError(friendlyError(err));
      }
    });
  }, [router]);

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-5 md:px-8 py-8 md:py-12">
        <p className="text-danger">{error}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-6xl px-5 md:px-8 py-8 md:py-12" aria-busy="true">
        <div className="h-10 w-72 max-w-full rounded-xl bg-surface animate-pulse" />
        <div className="mt-4 h-5 w-96 max-w-full rounded-lg bg-surface animate-pulse" />
        <div className="mt-8 h-28 rounded-2xl bg-surface animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 py-8 md:py-12">
      <Greeting name={profile.user_name} />

      {/*JSON.stringify(profile, null, 2)*/}

      <p className="mt-3 max-w-2xl text-text-muted">
        Get instant feedback on your pose, powered by computer vision. Whether you&apos;re holding a
        freeze or flowing through yoga, FormIQ helps you move smarter.
      </p>

      {/* Continue */}
      <section className="mt-8 card p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="size-16 md:size-20 shrink-0 rounded-xl bg-surface overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/previews/down_dog.png" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="caption eyebrow">Continue</p>
          <h2 className="section-title mt-0.5">Down Dog</h2>
          <p className="caption mt-0.5">Yoga · Beginner</p>
        </div>
        <a href="/learn-yoga/down_dog" className="btn btn-primary w-full sm:w-auto px-6">
          Resume
        </a>
      </section>

      {/* Disciplines */}
      <section className="mt-10">
        <h2 className="section-title">Disciplines</h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          {DISCIPLINES.map((d) => (
            <a
              key={d.href}
              href={d.href}
              target="_self"
              className="card p-5 min-h-11 flex items-center justify-between gap-3 hover:border-text-muted/40 hover:bg-surface/50 transition-colors"
            >
              <span>
                <span className="block font-semibold">{d.label}</span>
                <span className="caption">{d.caption}</span>
              </span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="text-text-muted shrink-0" aria-hidden="true">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
