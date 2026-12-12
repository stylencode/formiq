'use client';

import { useEffect, useState } from 'react';

// Display-only: upcoming badges shown as locked tiles
const LOCKED_BADGES = [
  { name: 'Yoga Level 3', hint: 'Advanced poses' },
  { name: 'KungFu Level 1', hint: 'Coming soon' },
  { name: "Breakin' Level 1", hint: 'Coming soon' },
];

// strip a leading emoji/symbol from stored badge labels
const badgeName = (badge) => badge.replace(/^[^\p{L}\p{N}]+/u, '');

export default function MyBadgesPage() {
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    const storedBadges = ['🧘 Yoga Level 1', '🧘 Yoga Level 2', '🧘 Gymnastics Level 1'];

    if (localStorage.getItem('yoga_level_1') === 'accomplished') {
      storedBadges.push('🧘 Yoga Level 1');
    }

    setBadges(storedBadges);
  }, []);

  const resetBadge = (key) => {
    localStorage.removeItem(key);
    setBadges((prev) => prev.filter((badge) => !badge.toLowerCase().includes('yoga')));
  };


  const total = badges.length + LOCKED_BADGES.length;
  const pct = total ? Math.round((badges.length / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 py-6 md:py-12">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="btn btn-ghost -ml-3 px-3 mb-2 text-sm"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back
      </button>

      <h1 className="page-title">Progress</h1>

      {/* Summary */}
      <section className="mt-6 card p-5 md:p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="caption eyebrow">Badges earned</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">
              {badges.length}
              <span className="text-text-muted text-lg font-medium"> / {total}</span>
            </p>
          </div>
          <p className="caption">{pct}% complete</p>
        </div>
        <div
          className="mt-4 h-1.5 rounded-full bg-surface-2 overflow-hidden"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full bg-success rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <h2 className="section-title mt-10">Badges</h2>

      {badges.length === 0 && (
        <p className="caption mt-2">No badges earned yet.</p>
      )}

      <ul className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {badges.map((badge, i) => (
          <li key={`earned-${i}`} className="card p-4 md:p-5 flex flex-col">
            <span className="size-11 rounded-full bg-success/10 text-success flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="9" r="6" />
                <path d="m8.5 14-1.5 7 5-3 5 3-1.5-7" />
              </svg>
            </span>
            <span className="mt-3 font-semibold leading-snug">{badgeName(badge)}</span>
            <span className="caption">Earned</span>
            <button
              onClick={() => resetBadge('yoga_level_1')}
              className="mt-auto pt-2 self-start min-h-11 text-[13px] text-text-muted hover:text-danger transition-colors"
            >
              Reset
            </button>
          </li>
        ))}
        {LOCKED_BADGES.map((b) => (
          <li key={b.name} className="rounded-2xl bg-surface border border-surface p-4 md:p-5 flex flex-col">
            <span className="size-11 rounded-full border border-border text-text-muted flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            <span className="mt-3 font-semibold leading-snug text-text-muted">{b.name}</span>
            <span className="caption">Locked · {b.hint}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
