'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

const moveOptions = ['stance', 'surprise', 'yoga'];

export default function LearnMoveSelectorPage() {
  const router = useRouter();

  const handleSelect = (e) => {
    const selected = e.target.value;
    if (selected) {
      router.push(`/learn-move/${selected}`);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white p-4 text-center relative">
      <button
        onClick={() => window.history.back()}
        className="px-5 mt-8 text-sm text-gray-400 hover:text-white underline"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold mb-6">Choose a Move to Learn</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mt-8">
        {moveOptions.map((label) => (
          <button
            key={label}
            onClick={() => router.push(`/learn-move/${label}`)}
            className="flex flex-col items-center bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition"
          >
            <img
              src={`/previews/${label}.jpg`}
              alt={label}
              className="w-32 h-32 object-cover rounded mb-2"
            />
            <span className="text-white font-semibold text-lg capitalize">
              {label}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
