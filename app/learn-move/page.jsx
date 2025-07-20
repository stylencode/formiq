'use client';

import React, { useEffect, useRef, useState } from 'react';
import PoseMatcherCanvas from '../../components/PoseMatcherCanvas'
import { usePoseMatcher } from '../../components/usePoseMatcher';

export default function LearnMovePage() {
  const videoRef = useRef(null);
  const leftCanvasRef = useRef(null);
  const rightCanvasRef = useRef(null);

  const [status, setStatus] = useState('');
  const [currentLabel, setCurrentLabel] = useState('');
  const [progress, setProgress] = useState(0);

  usePoseMatcher({
    videoRef,
    leftCanvasRef,
    rightCanvasRef,
    labels: ['stance', 'surprise', 'yoga'],
    onMatchUpdate: ({ label, matched, score, currentIndex, total, done }) => {
      setCurrentLabel(label);
      setProgress((currentIndex / total) * 100);
      setStatus(
        done
          ? '🎉 You completed all moves!'
          : matched
          ? `✅ Matched ${label} (${score.toFixed(3)})`
          : `❌ Try matching ${label} (${score.toFixed(3)})`
      );
    },
  });

  return (
    <main className="min-h-screen bg-black text-white p-4 text-center">
      <h1 className="text-2xl font-bold mb-4">Learn This Move</h1>

      <div className="text-yellow-400 mb-2 text-lg">
        Match this move: {currentLabel.toUpperCase()}
      </div>
      <div className="text-green-400 mb-2">{status}</div>

      <div className="w-4/5 mx-auto bg-gray-700 h-5 rounded-full overflow-hidden mb-4">
        <div
          className="bg-green-400 h-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <PoseMatcherCanvas
        videoRef={videoRef}
        leftCanvasRef={leftCanvasRef}
        rightCanvasRef={rightCanvasRef}
      />
    </main>
  );
}
