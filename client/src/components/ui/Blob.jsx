import { getBlob, colorValue } from '../../lib/blob';
import { cn } from '../../lib/utils';

/**
 * Static watercolor-like organic blob. Overlapping blobs use mix-blend-multiply,
 * just like the stains of the Cuncuna logo.
 */
export default function Blob({ shape = 0, color = 'yellow', opacity = 0.85, blend = true, className, style }) {
  const d = getBlob(shape);
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
      className={cn('pointer-events-none', blend && 'mix-blend-multiply', className)}
      style={style}
    >
      <path d={d} fill={colorValue(color)} fillOpacity={opacity} />
      {/* Slightly darker watercolor edge */}
      <path d={d} fill="none" stroke={colorValue(color)} strokeOpacity={0.6} strokeWidth={1.2} />
    </svg>
  );
}
