'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PosePicker from '../../components/PosePicker';
import { listCustomPoses } from '../../utils/pose/references';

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
  // goal poses made in the Pose studio (stored in this browser)
  const [custom, setCustom] = useState([]);
  useEffect(() => setCustom(listCustomPoses().map((p) => p.slug)), []);

  const handleSelect = (e) => {
    const selected = e.target.value;
    if (selected) {
      router.push(`/learn-yoga/${selected}`);
    }
  };

  return (
    <>
      <PosePicker
        title="Yoga"
        subtitle="Pick a pose to practise"
        options={[...moveOptions, ...custom]}
        onSelect={(label) => router.push(`/learn-yoga/${label}`)}
        onBack={() => window.history.back()}
      />
      <div className="mx-auto max-w-6xl px-5 md:px-8 -mt-2 pb-10">
        <Link href="/pose-studio" className="btn btn-secondary">
          Create a goal pose from a photo or the camera
        </Link>
      </div>
    </>
  );
}
