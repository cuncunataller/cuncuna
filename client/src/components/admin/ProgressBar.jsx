import { cn } from '../../lib/utils';

export default function ProgressBar({ value = 0, className, tone = 'pink', label }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const color = { pink: 'bg-cuncuna-pink-deep', green: 'bg-whatsapp', red: 'bg-cuncuna-pink-dark' }[tone];
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-cuncuna-gray/25', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-300', color)} style={{ width: `${pct}%` }} />
    </div>
  );
}
