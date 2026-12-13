import { SKELETON_EDGES } from './geometry';

export function themeColor(name, fallback) {
  if (typeof window === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

const LOW_VIS = 0.5;

/**
 * Draw a normalised pose (centred on the mid-hip, torso length = 1).
 * Joints the camera can't see well are drawn faint so a guessed limb doesn't
 * look like a confident one.
 */
export function drawNormalizedPose(ctx, pose, { reference = false, highlight = [], scale = 125 } = {}) {
  const stroke = reference ? themeColor('--skeleton-ref', '#FFFFFF') : themeColor('--skeleton-you', '#22C55E');
  const bad = themeColor('--skeleton-bad', '#DC2626');
  const offsetX = reference ? 150 : ctx.canvas.width / 2;
  const offsetY = ctx.canvas.height / 2;
  const pt = (i) => ({ x: pose[i].x * scale + offsetX, y: pose[i].y * scale + offsetY });
  const vis = (i) => pose[i].visibility ?? 1;
  const hl = new Set(highlight);

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  for (const [a, b] of SKELETON_EDGES) {
    ctx.globalAlpha = Math.min(vis(a), vis(b)) < LOW_VIS ? 0.35 : 1;
    const p1 = pt(a);
    const p2 = pt(b);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }
  for (let i = 0; i < pose.length; i++) {
    ctx.globalAlpha = vis(i) < LOW_VIS ? 0.35 : 1;
    const p = pt(i);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7, 0, 2 * Math.PI);
    ctx.fillStyle = hl.has(i) ? bad : '#FFFFFF';
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Draw image-space landmarks (0–1 of width/height) over a picture of size w×h. */
export function drawImagePose(ctx, landmarks, w, h, { color = '#22C55E' } = {}) {
  const r = Math.max(3, Math.round(Math.min(w, h) / 120));
  ctx.lineWidth = Math.max(2, r * 0.8);
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  for (const [a, b] of SKELETON_EDGES) {
    ctx.globalAlpha = Math.min(landmarks[a].visibility ?? 1, landmarks[b].visibility ?? 1) < LOW_VIS ? 0.35 : 1;
    ctx.beginPath();
    ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
    ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
    ctx.stroke();
  }
  for (let i = 11; i < landmarks.length; i++) {
    if (i >= 17 && i <= 22) continue; // fingers
    ctx.globalAlpha = (landmarks[i].visibility ?? 1) < LOW_VIS ? 0.35 : 1;
    ctx.beginPath();
    ctx.arc(landmarks[i].x * w, landmarks[i].y * h, r, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = Math.max(1, r / 3);
    ctx.stroke();
    ctx.lineWidth = Math.max(2, r * 0.8);
  }
  ctx.globalAlpha = 1;
}
