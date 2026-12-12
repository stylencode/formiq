'use client';

import React, { useEffect, useRef, useState } from 'react';
import LessonStage from '../../components/LessonStage';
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
  // display-only: latest match score / position for the HUD
  const [score, setScore] = useState(null);
  const [matched, setMatched] = useState(false);
  const [step, setStep] = useState({ current: 0, total: 3 });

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
      setScore(score);
      setMatched(matched);
      setStep({ current: currentIndex, total });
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

  const phase = showButtons
    ? 'buttons'
    : showAccomplished
    ? 'complete'
    : status.includes('completed')
    ? 'passed'
    : 'live';

  const stageOverlay =
    !started && countdown === null ? (
      <button onClick={handleStart} className="btn btn-primary px-8">
        Start
      </button>
    ) : countdown !== null ? (
      <div className="text-7xl font-semibold text-stage-text tabular-nums animate-pulse">
        {countdown}
      </div>
    ) : null;

  return (
    <LessonStage
      videoRef={videoRef}
      leftCanvasRef={leftCanvasRef}
      rightCanvasRef={rightCanvasRef}
      slug={started ? currentLabel : ''}
      heading={started && currentLabel ? `Match this move: ${currentLabel}` : 'Test this move'}
      status={started ? status : 'Press Start, then match each pose in turn.'}
      match={score}
      matched={matched}
      hold={progress}
      holdLabel="Progress"
      steps={step}
      phase={phase}
      passedTitle="All moves matched"
      passedSubtitle="Nicely done!"
      completeSubtitle="Yoga Level 1 accomplished."
      primaryAction={{ href: '/learn-move', label: 'Learn again' }}
      secondaryAction={{ href: '/my-badges', label: 'My badges' }}
      stageOverlay={stageOverlay}
      onBack={() => window.history.back()}
    />
  );
}
