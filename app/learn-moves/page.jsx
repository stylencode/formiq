'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import PosePicker from '../../components/PosePicker';

//const moveOptions = ['stance', 'surprise', 'yoga','stance-1', 'surprise-1', 'yoga-1','stance-3', 'surprise-3', 'yoga-3'];


const moveOptions = ['down_dog', 'up_dog', 'cobra','warrior_2', 'ext_side_angle', 'reverse_triangle','eagle', 'chair', 'camel', 'rabbit', 'standing_row', 'revolved_side_angle', 'crow', 'half_moon', 'headstand', 'wheel'];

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
      router.push(`/learn-moves/${selected}`);
    }
  };

  return (
    <PosePicker
      title="Learn a move"
      subtitle="Pick a pose to practise"
      options={moveOptions}
      onSelect={(label) => router.push(`/learn-moves/${label}`)}
      onBack={() => window.history.back()}
    />
  );
}
