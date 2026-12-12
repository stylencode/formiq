'use client';

import React, { useEffect, useRef, useState } from 'react';
import { poseInitials, poseName } from './poses';

/**
 * Pose preview image from /previews/{slug}.png.
 * Falls back to a neutral placeholder with the pose initials when the file is missing.
 */
export default function PoseThumb({ slug, className = '', dark = false }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);

  // The image can fail before React hydrates (onError never fires) — check on mount.
  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [slug]);

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${
        dark ? 'bg-stage-surface' : 'bg-surface'
      } ${className}`}
    >
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={`/previews/${slug}.png`}
          alt={poseName(slug)}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <span
          aria-label={`${poseName(slug)} (no preview)`}
          className={`font-semibold tracking-tight text-2xl ${
            dark ? 'text-stage-muted' : 'text-text-muted'
          }`}
        >
          {poseInitials(slug)}
        </span>
      )}
    </div>
  );
}
