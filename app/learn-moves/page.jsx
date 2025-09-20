'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

const moveOptions = ['stance', 'surprise', 'yoga','stance-1', 'surprise-1', 'yoga-1','stance-3', 'surprise-3', 'yoga-3'];

/* 
Yoga Beginner
------------
Down Dog / Up dog / Cobra / Warrior 2 / Extended side angle / Reverse triangle

Inter.
------
Eagle / Chair - Utkanasa / Camel / Rabbit / Standing Bow / Revolved Side Angle

Adv.
-----
Crow - Bakanasa / Half Moon / Headstand / Wheel

*/


export default function LearnMoveSelectorPage() {
  const router = useRouter();

  const handleSelect = (e) => {
    const selected = e.target.value;
    if (selected) {
      router.push(`/learn-moves/${selected}`);
    }
  };

  return (
    <main className="min-h-screen text-center relative">
      <button
        onClick={() => window.history.back()}
        className="px-5 mt-8 text-sm text-gray-400 hover:text-white underline"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold mb-6">Choose a move to Learn</h1>

      <div className="grid grid-cols-4 sm:grid-cols-3 gap-6 mt-8">
        {moveOptions.map((label) => (
          <button
            key={label}
            onClick={() => router.push(`/learn-moves/${label}`)}
            className="flex flex-col items-center rounded-lg p-4 hover:bg-gray-700 transition"
          >
            <img
              src={`/previews/${label}.jpg`}
              alt={label}
              className="w-32 h-32 object-cover rounded mb-2"
            />
            <span className=" font-semibold text-lg capitalize">
              {label}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
