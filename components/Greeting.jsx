'use client';

import { useEffect, useState } from 'react';

// Time-of-day greeting computed in the browser (server time would be UTC).
export default function Greeting({ name }) {
  const [part, setPart] = useState('Welcome back');

  useEffect(() => {
    const h = new Date().getHours();
    setPart(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
  }, []);

  return (
    <h1 className="page-title">
      {part}
      {name ? `, ${name}` : ''}
    </h1>
  );
}
