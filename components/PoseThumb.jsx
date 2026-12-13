'use client';

import React, { useEffect, useRef, useState } from 'react';
import { poseInitials, poseName } from './poses';
import { getCustomPose, isCustomSlug } from '../utils/pose/references';

/**
 * Pose preview image from /previews/{slug}.png.
 * Falls back to a neutral placeholder with the pose initials when the file is missing.
 */
export default function PoseThumb({ slug, className = '', dark = false }) {
  const [failed, setFailed] = useState(false);
  // Poses made in the Pose studio keep a small preview in this browser.
  const [customSrc, setCustomSrc] = useState(null);
  const imgRef = useRef(null);
  const custom = isCustomSlug(slug);

  // The image can fail before React hydrates (onError never fires) — check on mount.
  useEffect(() => {
    if (custom) {
      const thumb = getCustomPose(slug)?.thumb || null;
      setCustomSrc(thumb);
      setFailed(!thumb);
      return;
    }
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [slug, custom]);

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${
        dark ? 'bg-stage-surface' : 'bg-surface'
      } ${className}`}
    >
      {custom && !customSrc ? (
        <span
          aria-label={`${poseName(slug)} (no preview)`}
          className={`font-semibold tracking-tight text-2xl ${dark ? 'text-stage-muted' : 'text-text-muted'}`}
        >
          {poseInitials(slug)}
        </span>
      ) : !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={custom ? customSrc : `/previews/${slug}.png`}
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
