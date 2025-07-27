'use client';

import React from 'react';

export default function PoseMatcherCanvas({ videoRef, leftCanvasRef, rightCanvasRef }) {
  return (
    <div className="relative w-[640px] h-[480px] mx-auto">
      <video
        ref={videoRef}
        width="640"
        height="480"
        className="absolute top-0 left-0 rounded opacity-50 z-10"
        autoPlay
        muted
        playsInline
      />
      <canvas
        ref={leftCanvasRef}
        width="640"
        height="480"
        className="absolute top-0 left-0 bg-transparent z-20"
      />
      <canvas
        ref={rightCanvasRef}
        width="640"
        height="480"
        className="absolute top-0 left-0 bg-transparent z-30"
      />
    </div>

  );
}
