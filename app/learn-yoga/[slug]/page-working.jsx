'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import PoseMatcherCanvas from '../../../components/PoseMatcherCanvas';
import { usePoseMatcher } from '../../../components/usePoseMatcher';

export default function LearnMovePage() {
  const videoRef = useRef(null);
  const leftCanvasRef = useRef(null);
  const rightCanvasRef = useRef(null);

  const params = useParams();
  const moveLabel = Array.isArray(params.slug) ? params.slug[0] : params.slug || '';

  const [status, setStatus] = useState('');
  const [showAccomplished, setShowAccomplished] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [currentLabel, setCurrentLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [controller, setController] = useState(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (moveLabel) {
      setStarted(false);
      setStatus('');
      setProgress(0);
      setCurrentLabel(moveLabel);
      setShowAccomplished(false);
      setShowButtons(false);
      setStarted(true);

      if (controller) controller.abort();
      const newController = new AbortController();
      setController(newController);
    }
  }, [moveLabel]);

  usePoseMatcher({
    videoRef,
    leftCanvasRef,
    rightCanvasRef,
    labels: moveLabel ? [moveLabel] : [],
    enabled: started,
    signal: controller?.signal,
    onMatchUpdate: ({ label, matched, score, currentIndex, total, done }) => {
      if (!started) return;

      setCurrentLabel(label);
      setProgress((currentIndex / total) * 100);
      setStatus(
        done
          ? '🎉 You completed this move!'
          : matched
          ? `✅ Matched ${label} (${score.toFixed(3)})`
          : `❌ Try matching ${label} (${score.toFixed(3)})`
      );

      if (done) {
        setTimeout(() => {
          setShowAccomplished(true);
          setTimeout(() => {
            setShowButtons(true);
          }, 2000);
        }, 2000);
      }
    },
  });

  return (
    <main className="min-h-screen bg-black text-white p-4 text-center relative">
      <button
        onClick={() => window.history.back()}
        className="px-5 mt-8 text-sm text-gray-400 hover:text-white underline"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold mb-4">Learn This Move</h1>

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

      {started && (
        <PoseMatcherCanvas
          videoRef={videoRef}
          leftCanvasRef={leftCanvasRef}
          rightCanvasRef={rightCanvasRef}
        />
      )}

      {status.includes('completed') && !showAccomplished && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className="text-5xl font-extrabold text-green-400 animate-pulse">
            🎉 YOU LEARNED THIS MOVE! 🎉
          </div>
        </div>
      )}

      {showAccomplished && !showButtons && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-90 z-50">
          <div className="text-4xl font-bold text-blue-400 animate-fade-in">
            ✅ Move Complete
          </div>
        </div>
      )}

      {showButtons && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-50 bg-black bg-opacity-95">
          <a
            href="/learn-move"
            className="bg-white text-black font-bold py-3 px-6 rounded-lg text-xl"
          >
            🔁 Learn another
          </a>
          <a
            href="/test-move"
            className="bg-yellow-400 text-black font-bold py-3 px-6 rounded-lg text-xl"
          >
            🏅 Test my Moves
          </a>
        </div>
      )}
    </main>
  );
}
