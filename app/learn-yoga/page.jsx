'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import PosePicker from '../../components/PosePicker';

//const moveOptions = ['down_dog', 'up_dog', 'cobra','warrior_2', 'ext_side_angle', 'reverse_triangle','eagle', 'chair', 'camel', 'rabbit', 'standing_row', 'revolved_side_angle', 'crow', 'half_moon', 'headstand', 'wheel'];

const moveOptions = ['down_dog','eagle','warrior_2'];

/* 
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
      router.push(`/learn-yoga/${selected}`);
    }
  };

  return (
    <PosePicker
      title="Yoga"
      subtitle="Pick a pose to practise"
      options={moveOptions}
      onSelect={(label) => router.push(`/learn-yoga/${label}`)}
      onBack={() => window.history.back()}
    />
  );
}
