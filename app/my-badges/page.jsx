'use client';

import { useEffect, useState } from 'react';

export default function MyBadgesPage() {
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    const storedBadges = [];

    if (localStorage.getItem('yoga_level_1') === 'accomplished') {
      storedBadges.push('🧘 Yoga Level 1');
    }

    setBadges(storedBadges);
  }, []);

  const resetBadge = (key) => {
    localStorage.removeItem(key);
    setBadges((prev) => prev.filter((badge) => !badge.toLowerCase().includes('yoga')));
  };

  return (
    <main className="min-h-screen bg-black text-white p-6 text-center">
      <h1 className="text-3xl font-bold mb-6">🏅 My Badges</h1>

      {badges.length === 0 ? (
        <p className="text-gray-400">No badges earned yet.</p>
      ) : (
        <ul className="flex flex-col items-center gap-4">
          {badges.map((badge, i) => (
            <li
              key={i}
              className="bg-green-600 px-6 py-3 rounded-lg text-xl font-semibold flex items-center justify-between gap-4"
            >
              {badge}
              <button
                onClick={() => resetBadge('yoga_level_1')}
                className="bg-red-500 text-white px-4 py-1 rounded"
              >
                Reset
              </button>
            </li>
          ))}
        </ul>
      )}
          <button
        onClick={() => window.history.back()}
        className="mt-8 text-sm text-gray-400 hover:text-white underline"
      >
        ← Back
      </button>
    </main>
  );
}
