'use client';

import React, { useEffect, useRef, useState } from 'react';
import PoseMatcherCanvas from '../../components/PoseMatcherCanvas';
import { usePoseMatcher } from '../../components/usePoseMatcher';

export default function TestMovePage() {
  const videoRef = useRef(null);
  const leftCanvasRef = useRef(null);
  const rightCanvasRef = useRef(null);

  const [status, setStatus] = useState('');
  const [showAccomplished, setShowAccomplished] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [currentLabel, setCurrentLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [started, setStarted] = useState(false);
  const [countdown, setCountdown] = useState(null);

  const handleStart = () => {
    let counter = 3;
    setCountdown(counter);
    const interval = setInterval(() => {
      counter -= 1;
      if (counter === 0) {
        clearInterval(interval);
        setCountdown(null);
        setStarted(true);
      } else {
        setCountdown(counter);
      }
    }, 1000);
  };

  usePoseMatcher({
    videoRef,
    leftCanvasRef,
    rightCanvasRef,
    labels: ['stance', 'surprise', 'yoga'],
    enabled: started,
    onMatchUpdate: ({ label, matched, score, currentIndex, total, done }) => {
      if (!started) return;

      setCurrentLabel(label);
      setProgress((currentIndex / total) * 100);
      setStatus(
        done
          ? '🎉 You completed all moves!'
          : matched
          ? `✅ Matched ${label} (${score.toFixed(3)})`
          : `❌ Try matching ${label} (${score.toFixed(3)})`
      );

      if (done) {
        setTimeout(() => {
          setShowAccomplished(true);
          localStorage.setItem('yoga_level_1', 'accomplished');

          setTimeout(() => {
            setShowButtons(true);
          }, 2000);
        }, 2000);
      }
    },
  });

  return (
    <main className="min-h-screen bg-black text-white p-4 text-center relative">
      <h1 className="text-2xl font-bold mb-4">Test This Move</h1>

      <button
        onClick={() => window.history.back()}
        className="px-5 mt-8 text-sm text-gray-400 hover:text-white underline"
      >
        ← Back
      </button>
      
      {!started && countdown === null && (
        <button
          onClick={handleStart}
          className="bg-green-500 px-6 py-2 rounded text-black font-bold text-lg mb-4"
        >
          Start
        </button>
        
      )}

      

      {countdown !== null && (
        <div className="text-6xl font-extrabold text-yellow-400 mb-4 animate-pulse">
          {countdown}
        </div>
      )}

      {started && (
        <>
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
        </>
      )}

      <PoseMatcherCanvas
        videoRef={videoRef}
        leftCanvasRef={leftCanvasRef}
        rightCanvasRef={rightCanvasRef}
      />

      {status.includes('completed') && !showAccomplished && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className="text-5xl font-extrabold text-green-400 animate-pulse">
            🎉 ALL MOVES MATCHED 🎉
          </div>
        </div>
      )}

      {showAccomplished && !showButtons && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-90 z-50">
          <div className="text-4xl font-bold text-blue-400 animate-fade-in">
            🧘 Yoga Level 1 Accomplished
          </div>
        </div>
      )}

      {showButtons && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-50 bg-black bg-opacity-95">
          <a
            href="/learn-move"
            className="bg-white text-black font-bold py-3 px-6 rounded-lg text-xl"
          >
            🔁 Learn Again
          </a>
          <a
            href="/my-badges"
            className="bg-yellow-400 text-black font-bold py-3 px-6 rounded-lg text-xl"
          >
            🏅 My Badges
          </a>
        </div>
        
      )}
      
    </main>
  );
}
