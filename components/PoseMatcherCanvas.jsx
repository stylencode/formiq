'use client';

import React from 'react';

// Responsive wrapper: the video and canvases keep their 640×480 internal
// drawing coordinates and are scaled to the container with CSS only.
export default function PoseMatcherCanvas({ videoRef, leftCanvasRef, rightCanvasRef, children }) {
  return (
    <div className="relative w-full max-w-[960px] aspect-[4/3] mx-auto">
      <video
        ref={videoRef}
        width="640"
        height="480"
        className="absolute inset-0 w-full h-full object-cover opacity-50 z-10"
        autoPlay
        muted
        playsInline
      />
      <canvas
        ref={leftCanvasRef}
        width="640"
        height="480"
        className="absolute inset-0 w-full h-full bg-transparent z-20"
      />
      <canvas
        ref={rightCanvasRef}
        width="640"
        height="480"
        className="absolute inset-0 w-full h-full bg-transparent z-30"
      />
      {children}
    </div>
  );
}
