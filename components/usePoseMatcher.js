import { useEffect, useRef } from 'react';
import { LandmarkSmoother } from '../utils/pose/oneEuro';
import { MatchJudge, comparePoses, normalizePose, toFrame43 } from '../utils/pose/geometry';
import { drawNormalizedPose } from '../utils/pose/draw';
import { getPoseLandmarker, runVideoLoop, startCamera } from '../utils/pose/landmarker';
import { loadReference } from '../utils/pose/references';

// Tuning. Scores are RMS distances in torso lengths over the scored joints.
// The new normalisation reads about 20% lower than the old one for the same
// error, so these sit a little under the old 0.1 to keep the same difficulty.
const MATCH_ON = 0.085; // enter "matched" below this
const MATCH_OFF = 0.1; // leave "matched" above this (hysteresis stops flicker)
const JOINT_ON = 0.15; // flag a joint red above this
const JOINT_OFF = 0.12; // clear the flag below this
const HOLD_STEP = 2;
const HOLD_TARGET = 120;

const DEFAULT_LABELS = ['down_dog', 'up_dog', 'cobra', 'warrior_2', 'ext_side_angle', 'reverse_triangle', 'eagle', 'chair', 'camel', 'rabbit', 'standing_row', 'revolved_side_angle', 'crow', 'half_moon', 'headstand', 'wheel'];

const shuffle = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

export function usePoseMatcher({
  videoRef,
  leftCanvasRef,
  rightCanvasRef,
  enabled,
  onMatchUpdate,
  labels = DEFAULT_LABELS,
}) {
  // Keep the latest callback without restarting the camera on every render.
  const onUpdateRef = useRef(onMatchUpdate);
  onUpdateRef.current = onMatchUpdate;
  const labelsKey = labels.join('|');

  useEffect(() => {
    if (!enabled || !labelsKey) return;
    let cancelled = false;
    const cleanups = [];

    const init = async () => {
      const order = shuffle(labelsKey.split('|'));
      const [landmarker, refs] = await Promise.all([
        getPoseLandmarker('VIDEO'),
        Promise.all(
          order.map((l) =>
            loadReference(l).catch((err) => {
              console.error('[pose]', err.message);
              return null;
            })
          )
        ),
      ]);
      // skip any pose whose reference file is missing instead of crashing the lesson
      const poses = order
        .map((label, i) => ({ label, ref: refs[i] && normalizePose(refs[i]) }))
        .filter((p) => p.ref);
      if (cancelled || !poses.length) return;

      const video = videoRef.current;
      const stopCamera = await startCamera(video);
      if (cancelled) return stopCamera();
      cleanups.push(stopCamera);

      const smoother = new LandmarkSmoother();
      const judge = new MatchJudge({ matchOn: MATCH_ON, matchOff: MATCH_OFF, jointOn: JOINT_ON, jointOff: JOINT_OFF });
      let index = 0;
      let holdCount = 0;

      cleanups.push(
        runVideoLoop(video, landmarker, (raw, t) => {
          if (!raw || index >= poses.length) return;
          const { label, ref } = poses[index];
          const live = normalizePose(smoother.smooth(toFrame43(raw, video.videoWidth, video.videoHeight), t));
          const cmp = comparePoses(live, ref);
          const { matched, badIndices } = judge.update(live, cmp);

          const leftCtx = leftCanvasRef.current?.getContext('2d');
          const rightCtx = rightCanvasRef.current?.getContext('2d');
          if (leftCtx) drawNormalizedPose(leftCtx, ref, { reference: true });
          if (rightCtx) drawNormalizedPose(rightCtx, live, { highlight: badIndices });

          if (matched) {
            holdCount += HOLD_STEP;
            if (holdCount > HOLD_TARGET) {
              index++;
              holdCount = 0;
              judge.reset();
            }
          }

          onUpdateRef.current?.({
            label,
            matched,
            score: (1 - cmp.score) * 100,
            rawScore: cmp.score,
            currentIndex: index,
            total: poses.length,
            done: index >= poses.length,
            badIndices,
            holdCount: index >= poses.length ? HOLD_TARGET : holdCount,
          });
        })
      );
    };

    init().catch((err) => console.error('[pose] could not start', err));

    return () => {
      cancelled = true;
      cleanups.reverse().forEach((fn) => fn());
    };
  }, [enabled, labelsKey, videoRef, leftCanvasRef, rightCanvasRef]);
}
