// MediaPipe Tasks PoseLandmarker, loaded once per running mode and shared.
// Replaces the legacy @mediapipe/pose 0.5 script: newer models, per-joint
// visibility, and the same API for a webcam stream or a single photo.

// Keep in step with the exact @mediapipe/tasks-vision version in package.json:
// the JS and the WASM must come from the same release.
export const TASKS_VISION_VERSION = '0.10.35';
const WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VISION_VERSION}/wasm`;

// "full" is the middle model: noticeably steadier than "lite" and still real-time
// on a laptop. "heavy" is more accurate again but ~30 MB and slow on phones.
const MODELS = {
  lite: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  full: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task',
  heavy: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task',
};

const cache = new Map();

async function create(runningMode, model) {
  const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
  const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
  const options = (delegate) => ({
    baseOptions: { modelAssetPath: MODELS[model], delegate },
    runningMode,
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    outputSegmentationMasks: false,
  });
  try {
    return await PoseLandmarker.createFromOptions(fileset, options('GPU'));
  } catch (err) {
    console.warn('[pose] GPU delegate unavailable, falling back to CPU', err);
    return PoseLandmarker.createFromOptions(fileset, options('CPU'));
  }
}

/** runningMode: 'VIDEO' for a camera stream, 'IMAGE' for a still photo. */
export function getPoseLandmarker(runningMode = 'VIDEO', model = 'full') {
  const key = `${runningMode}:${model}`;
  if (!cache.has(key)) {
    const p = create(runningMode, model);
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return cache.get(key);
}

/** Open the front camera at 4:3 when the device allows it. */
export async function startCamera(video, { width = 640, height = 480 } = {}) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: 'user', width: { ideal: width }, height: { ideal: height } },
  });
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  await video.play().catch(() => {});
  if (video.readyState < 2) {
    await new Promise((res) => video.addEventListener('loadeddata', res, { once: true }));
  }
  return () => {
    stream.getTracks().forEach((t) => t.stop());
    if (video.srcObject === stream) video.srcObject = null;
  };
}

/**
 * Run the landmarker on every new video frame. onPose(landmarks|null, tMs) is
 * called with raw image-normalised landmarks. Returns a stop function.
 */
export function runVideoLoop(video, landmarker, onPose) {
  let raf = 0;
  let stopped = false;
  let lastVideoTime = -1;
  let lastTs = 0;
  const tick = () => {
    if (stopped) return;
    if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
      lastVideoTime = video.currentTime;
      // timestamps must strictly increase
      const ts = Math.max(performance.now(), lastTs + 1);
      lastTs = ts;
      try {
        const res = landmarker.detectForVideo(video, ts);
        onPose(res.landmarks?.[0] ?? null, ts);
      } catch (err) {
        console.error('[pose] detect failed', err);
      }
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
}
