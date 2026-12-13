// Goal poses: the built-in ones in public/moves/*.json, plus poses people make in
// the Pose studio, which are kept in this browser (localStorage).
// Both use the same shape: { timestamp, landmarks: [33 × {x, y, z, visibility}] }.

const STORE_KEY = 'formiq-custom-poses';
export const CUSTOM_PREFIX = 'custom-';

export function isCustomSlug(slug = '') {
  return slug.startsWith(CUSTOM_PREFIX);
}

export function listCustomPoses() {
  if (typeof window === 'undefined') return [];
  try {
    const list = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function getCustomPose(slug) {
  return listCustomPoses().find((p) => p.slug === slug) || null;
}

function slugify(name) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'pose'
  );
}

/** Saves and returns the stored entry. The slug carries the name so it reads well in URLs. */
export function saveCustomPose({ name, landmarks, thumb = null, source = 'photo' }) {
  const id = Math.random().toString(36).slice(2, 6);
  const entry = {
    slug: `${CUSTOM_PREFIX}${slugify(name)}-${id}`,
    name: name.trim() || 'My pose',
    timestamp: Date.now(),
    source,
    thumb,
    landmarks: landmarks.map(({ x, y, z, visibility }) => ({ x, y, z: z ?? 0, visibility: visibility ?? 1 })),
  };
  const list = [entry, ...listCustomPoses()];
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
  } catch (err) {
    // Usually the quota: retry without the preview image.
    entry.thumb = null;
    localStorage.setItem(STORE_KEY, JSON.stringify([entry, ...listCustomPoses()]));
  }
  return entry;
}

export function deleteCustomPose(slug) {
  localStorage.setItem(STORE_KEY, JSON.stringify(listCustomPoses().filter((p) => p.slug !== slug)));
}

/** Same JSON format as the files in public/moves. */
export function toMoveJson(landmarks) {
  return JSON.stringify({ timestamp: Date.now(), landmarks }, null, 2);
}

export async function loadReference(label) {
  if (isCustomSlug(label)) {
    const p = getCustomPose(label);
    if (!p) throw new Error(`Custom pose "${label}" isn't saved in this browser`);
    return p.landmarks;
  }
  const res = await fetch(`/moves/${label}.json`);
  if (!res.ok) throw new Error(`No reference pose for "${label}" (${res.status})`);
  return (await res.json()).landmarks;
}
