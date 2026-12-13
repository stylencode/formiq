// Pose geometry shared by live matching and the goal-pose studio.

// The joints that decide a match: nose, shoulders, elbows, wrists, hips, knees,
// ankles. Face detail, fingers and toes are left out because they are small,
// noisy, and don't say much about form.
export const SCORED_JOINTS = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

export const JOINT_NAMES = {
  0: 'head',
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
  27: 'left ankle',
  28: 'right ankle',
};

export const SKELETON_EDGES = [
  [11, 12], [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [24, 26], [26, 28],
  [11, 13], [13, 15], [12, 14], [14, 16],
];

// Every reference in public/moves was recorded from a 640×480 (4:3) webcam.
// Landmarks are normalised to the image's width and height separately, so a
// photo or camera with another aspect ratio has to be mapped into the same 4:3
// space or the body gets stretched.
export function toFrame43(landmarks, width, height) {
  if (!width || !height) return landmarks;
  const k = width / (height * (4 / 3));
  if (Math.abs(k - 1) < 1e-3) return landmarks;
  return landmarks.map((p) => ({ ...p, x: 0.5 + (p.x - 0.5) * k }));
}

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * Centre on the mid-hip and scale by torso length (mid-hip → mid-shoulder).
 * Using both sides is far steadier than one hip and one shoulder, which
 * foreshortens in side-on poses and jitters with that single joint.
 */
export function normalizePose(pose) {
  const hip = mid(pose[23], pose[24]);
  const sh = mid(pose[11], pose[12]);
  const scale = Math.hypot(sh.x - hip.x, sh.y - hip.y) || 1e-6;
  return pose.map((p) => ({
    x: (p.x - hip.x) / scale,
    y: (p.y - hip.y) / scale,
    z: p.z ?? 0,
    visibility: p.visibility ?? 1,
  }));
}

/**
 * Compare a normalised live pose to a normalised reference.
 * Joints the reference itself couldn't see (e.g. the hidden side in crow) are
 * skipped. Returns the RMS distance over the joints used, and each joint's distance.
 */
export function comparePoses(live, ref, { refMinVisibility = 0.5 } = {}) {
  const dist = {};
  let sum = 0;
  let n = 0;
  for (const i of SCORED_JOINTS) {
    if ((ref[i].visibility ?? 1) < refMinVisibility) continue;
    const d = Math.hypot(live[i].x - ref[i].x, live[i].y - ref[i].y);
    dist[i] = d;
    sum += d * d;
    n++;
  }
  return { score: n ? Math.sqrt(sum / n) : Infinity, dist };
}

/**
 * Turns noisy per-frame scores into steady decisions with hysteresis: a joint
 * turns red past `jointOn` and only goes back once it is under `jointOff`;
 * the pose counts as matched under `matchOn` and stays matched until `matchOff`.
 * Joints the camera can't see well are never flagged.
 */
export class MatchJudge {
  constructor({
    matchOn = 0.1,
    matchOff = 0.12,
    jointOn = 0.15,
    jointOff = 0.12,
    liveMinVisibility = 0.5,
  } = {}) {
    this.o = { matchOn, matchOff, jointOn, jointOff, liveMinVisibility };
    this.reset();
  }

  reset() {
    this.matched = false;
    this.bad = new Set();
  }

  update(live, { score, dist }) {
    const { matchOn, matchOff, jointOn, jointOff, liveMinVisibility } = this.o;
    this.matched = this.matched ? score < matchOff : score < matchOn;

    for (const key of Object.keys(dist)) {
      const i = Number(key);
      const visible = (live[i].visibility ?? 1) >= liveMinVisibility;
      if (!visible) this.bad.delete(i);
      else if (this.bad.has(i)) {
        if (dist[i] < jointOff) this.bad.delete(i);
      } else if (dist[i] > jointOn) this.bad.add(i);
    }
    for (const i of [...this.bad]) if (!(i in dist)) this.bad.delete(i);

    // worst first, so feedback names the joints that matter most
    const badIndices = [...this.bad].sort((a, b) => dist[b] - dist[a]);
    return { matched: this.matched, badIndices };
  }
}
