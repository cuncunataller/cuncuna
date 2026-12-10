// Organic blob generator. Every shape has the same number of points/commands,
// so Framer Motion can morph smoothly between any two of them.

/**
 * Builds a closed smooth path (Catmull-Rom → cubic Bézier) from radii (0–1).
 * @param {number[]} radii  one radius per point, relative to half the size
 * @param {number} size     viewBox size (200 for SVG blobs, 1 for objectBoundingBox clip paths)
 */
export function blobPath(radii, size = 200) {
  const n = radii.length;
  const c = size / 2;
  const fmt = (v) => Number(v.toFixed(size === 1 ? 4 : 2));
  const pts = radii.map((r, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [c + Math.cos(angle) * r * c, c + Math.sin(angle) * r * c];
  });

  let d = `M${fmt(pts[0][0])},${fmt(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${fmt(c1[0])},${fmt(c1[1])} ${fmt(c2[0])},${fmt(c2[1])} ${fmt(p2[0])},${fmt(p2[1])}`;
  }
  return `${d}Z`;
}

// Hand-tuned radii — watercolor-like, never perfectly round.
export const BLOB_SHAPES = [
  [0.95, 0.8, 0.92, 0.84, 0.97, 0.78, 0.9, 0.86],
  [0.86, 0.97, 0.8, 0.93, 0.83, 0.96, 0.79, 0.92],
  [0.98, 0.84, 0.78, 0.95, 0.88, 0.8, 0.96, 0.82],
  [0.82, 0.92, 0.97, 0.8, 0.94, 0.9, 0.78, 0.97],
  [0.92, 0.78, 0.96, 0.9, 0.8, 0.98, 0.86, 0.8],
  [0.8, 0.95, 0.86, 0.98, 0.79, 0.88, 0.96, 0.84],
  [0.97, 0.9, 0.8, 0.86, 0.98, 0.82, 0.84, 0.94],
  [0.88, 0.8, 0.98, 0.82, 0.9, 0.95, 0.8, 0.88],
];

export const getBlob = (index, size = 200) => blobPath(BLOB_SHAPES[index % BLOB_SHAPES.length], size);

// Brand colors as raw values (for SVG fills).
export const BRAND = {
  yellow: '#F9E4A0',
  'yellow-deep': '#F4CE5C',
  pink: '#FDB0B8',
  'pink-deep': '#F7838F',
  blue: '#C5E5F5',
  'blue-deep': '#8DCBEA',
  'yellow-light': '#FDF3D3',
  'pink-light': '#FFE3E6',
  'blue-light': '#E7F4FB',
  gray: '#A7A9AC',
  'gray-dark': '#4A4A4A',
  cream: '#FBF8F3',
  'cream-deep': '#F3EDE3',
};

export const colorValue = (name) => BRAND[name] || name;
