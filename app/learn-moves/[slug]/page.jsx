'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import LessonStage from '../../../components/LessonStage';
import { usePoseMatcher } from '../../../components/usePoseMatcher';
import { poseName } from '../../../components/poses';

export default function LearnMovePage() {
  const videoRef = useRef(null);
  const leftCanvasRef = useRef(null);
  const rightCanvasRef = useRef(null);

  const params = useParams();
  const moveLabel = Array.isArray(params.slug) ? params.slug[0] : params.slug || '';
  
  let randomInt = Math.floor(Math.random() * 4);
  let phrase = ['Adjust your', 'Fix your', 'Try focusing on', 'Mind your'];
  let msg;
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showAccomplished, setShowAccomplished] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [currentLabel, setCurrentLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [controller, setController] = useState(null);
  const [started, setStarted] = useState(false);
  // display-only: latest match score for the HUD
  const [score, setScore] = useState(null);
  const [matched, setMatched] = useState(false);

  useEffect(() => {

    const interval = setInterval(() => {
      randomInt = Math.floor(Math.random() * 4);
      console.log(randomInt);
    }, 3000);

    return () => clearInterval(interval);
  }, []);



  useEffect(() => {
    if (moveLabel) {
      setStarted(false);
      setStatus('');
      setFeedback('');
      setProgress(0);
      setCurrentLabel('');
      setShowAccomplished(false);
      setShowButtons(false);
      setStarted(true);

      if (controller) controller.abort();
      const newController = new AbortController();
      setController(newController);
    }
  }, [moveLabel]);

  const jointFeedback = (badIndices = []) => {
    const jointMap = {
      11: 'left shoulder',
      12: 'right shoulder',
      13: 'left elbow',
      14: 'right elbow',
      15: 'left wrist',
      16: 'right wrist',
      23: 'left hip',
      24: 'right hip',
      25: 'left knee',
      26: 'right knee',

    };
    if (!badIndices.length) return '';
    const selected = badIndices
      .map(i => jointMap[i])
      .filter(Boolean)
      .slice(0, 2); // limit to top 2 suggestions
    if (!selected.length) return '';

    console.log(phrase[randomInt]);
    msg = `${phrase[randomInt]} ${selected.join(' and ')}.`;

    return msg;
  };

  usePoseMatcher({
    videoRef,
    leftCanvasRef,
    rightCanvasRef,
    labels: moveLabel ? [moveLabel] : [],
    enabled: started,
    signal: controller?.signal,
    onMatchUpdate: ({ label, matched, score, currentIndex, total, done, holdCount, badIndices }) => {
      if (!started) return;

      setCurrentLabel(label);
      setProgress(holdCount);
      setScore(score);
      setMatched(matched);

      setStatus(
        done
          ? '🎉 You completed this move!'
          : matched
          ? `✅ Matched ${poseName(label)} (${score.toFixed(1)}%)`
          : `❌ Try matching ${poseName(label)} (${score.toFixed(1)}%)`
      );

      setFeedback(matched ? '' : jointFeedback(badIndices));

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

  const phase = showButtons
    ? 'buttons'
    : showAccomplished
    ? 'complete'
    : status.includes('completed')
    ? 'passed'
    : 'live';

  return (
    <LessonStage
      videoRef={videoRef}
      leftCanvasRef={leftCanvasRef}
      rightCanvasRef={rightCanvasRef}
      slug={moveLabel}
      heading={`Let's learn ${poseName(currentLabel || moveLabel).toLowerCase()}`}
      status={status}
      feedback={feedback}
      match={score}
      matched={matched}
      hold={progress / 1.2 /* holdCount advances at 120 */}
      phase={phase}
      passedTitle="Pose passed"
      passedSubtitle="Nicely done!"
      completeSubtitle="Lesson is complete."
      primaryAction={{ href: '/learn-moves', label: 'Next pose' }}
      secondaryAction={{ href: '/learn-moves', label: 'Try again' }}
      onBack={() => window.history.back()}
    />
  );
}
