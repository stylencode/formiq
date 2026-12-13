// components/poses.js — display helpers for pose slugs (no matching logic here)

// Levels, from the curriculum notes in app/learn-*/page.jsx
export const POSE_LEVELS = {
  down_dog: 'Beginner',
  up_dog: 'Beginner',
  cobra: 'Beginner',
  warrior_2: 'Beginner',
  ext_side_angle: 'Beginner',
  reverse_triangle: 'Beginner',
  eagle: 'Intermediate',
  chair: 'Intermediate',
  camel: 'Intermediate',
  rabbit: 'Intermediate',
  standing_row: 'Intermediate',
  revolved_side_angle: 'Intermediate',
  crow: 'Advanced',
  half_moon: 'Advanced',
  headstand: 'Advanced',
  wheel: 'Advanced',
};

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export function poseLevel(slug) {
  if (slug && slug.startsWith('custom-')) return 'Your pose';
  return POSE_LEVELS[slug] || 'Practice';
}

// Custom goal poses from the Pose studio are slugged custom-<name>-<4-char id>.
const CUSTOM_SLUG = /^custom-(.+)-[a-z0-9]{4}$/;

export function poseName(slug = '') {
  const custom = slug.match(CUSTOM_SLUG);
  if (custom) slug = custom[1];
  return slug
    .split(/[_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function poseInitials(slug = '') {
  const custom = slug.match(CUSTOM_SLUG);
  if (custom) slug = custom[1];
  const parts = slug.split(/[_-]+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
}
