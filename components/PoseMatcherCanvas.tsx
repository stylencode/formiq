'use client';

import React from 'react';

type Props = {
  videoRef: React.RefObject<HTMLVideoElement>;
  leftCanvasRef: React.RefObject<HTMLCanvasElement>;
  rightCanvasRef: React.RefObject<HTMLCanvasElement>;
};

export default function PoseMatcherCanvas({ videoRef, leftCanvasRef, rightCanvasRef }: Props) {
  return (
    <div className="flex justify-center items-start gap-4 flex-wrap">
      <canvas
        ref={leftCanvasRef}
        width={640}
        height={480}
        className="bg-gray-800 rounded"
        style={{ marginLeft: '-640px' }}
      />
      <div className="relative">
        <video
          ref={videoRef}
          width={640}
          height={480}
          autoPlay
          muted
          playsInline
          className="absolute top-0 left-0 z-10 object-cover"
        />
        <canvas
          ref={rightCanvasRef}
          width={640}
          height={480}
          className="absolute top-0 left-0 z-20"
        />
      </div>
    </div>
  );
}
