// One Euro filter (Casiez et al., CHI 2012): a low-pass filter whose cutoff rises
// with speed. Holding still → heavy smoothing (no jitter); moving fast → light
// smoothing (little lag). https://gery.casiez.net/1euro/

function alpha(cutoffHz, dtSec) {
  const tau = 1 / (2 * Math.PI * cutoffHz);
  return 1 / (1 + tau / dtSec);
}

export class OneEuroFilter {
  constructor({ minCutoff = 1.0, beta = 0.0, dCutoff = 1.0 } = {}) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.reset();
  }

  reset() {
    this.x = null;
    this.dx = 0;
    this.t = null;
  }

  /** value: number, tMs: timestamp in ms, cutoffScale: <1 smooths harder for this sample */
  filter(value, tMs, cutoffScale = 1) {
    if (this.x === null || this.t === null) {
      this.x = value;
      this.t = tMs;
      return value;
    }
    const dt = Math.max((tMs - this.t) / 1000, 1e-3);
    this.t = tMs;
    const rawDx = (value - this.x) / dt;
    this.dx += alpha(this.dCutoff, dt) * (rawDx - this.dx);
    const cutoff = (this.minCutoff + this.beta * Math.abs(this.dx)) * cutoffScale;
    this.x += alpha(cutoff, dt) * (value - this.x);
    return this.x;
  }
}

/**
 * Smooths a full 33-point MediaPipe pose frame by frame.
 * - x/y/z each get a One Euro filter.
 * - Low-visibility joints (occluded, out of frame) are smoothed much harder, so a
 *   guessed leg position drifts slowly instead of jumping around.
 * - Visibility itself is smoothed so gating decisions don't flicker.
 * - After a gap (person left the frame) the filters restart.
 */
export class LandmarkSmoother {
  constructor({
    minCutoff = 0.8, // Hz at rest: lower = steadier, more lag
    beta = 4.0, // how fast the cutoff opens up with speed (coords/sec)
    dCutoff = 1.0,
    lowVisibility = 0.5,
    lowVisibilityScale = 0.25,
    resetAfterMs = 600,
  } = {}) {
    this.opts = { minCutoff, beta, dCutoff, lowVisibility, lowVisibilityScale, resetAfterMs };
    this.filters = null;
    this.vis = null;
    this.lastT = null;
  }

  reset() {
    this.filters = null;
    this.vis = null;
    this.lastT = null;
  }

  smooth(landmarks, tMs) {
    const { minCutoff, beta, dCutoff, lowVisibility, lowVisibilityScale, resetAfterMs } = this.opts;
    if (!this.filters || this.filters.length !== landmarks.length || tMs - this.lastT > resetAfterMs) {
      const make = () => new OneEuroFilter({ minCutoff, beta, dCutoff });
      this.filters = landmarks.map(() => ({ x: make(), y: make(), z: make() }));
      this.vis = landmarks.map((p) => p.visibility ?? 1);
    }
    this.lastT = tMs;

    return landmarks.map((p, i) => {
      const v = p.visibility ?? 1;
      this.vis[i] += 0.35 * (v - this.vis[i]);
      const scale = this.vis[i] < lowVisibility ? lowVisibilityScale : 1;
      const f = this.filters[i];
      return {
        x: f.x.filter(p.x, tMs, scale),
        y: f.y.filter(p.y, tMs, scale),
        z: f.z.filter(p.z ?? 0, tMs, scale),
        visibility: this.vis[i],
      };
    });
  }
}
