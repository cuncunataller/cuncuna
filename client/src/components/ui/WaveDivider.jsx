import { colorValue } from '../../lib/blob';
import { cn } from '../../lib/utils';

const WAVES = [
  'M0,64 C180,110 360,10 540,48 C720,86 900,120 1080,72 C1260,24 1350,40 1440,56 L1440,120 L0,120 Z',
  'M0,80 C240,20 420,110 720,70 C1020,30 1200,100 1440,60 L1440,120 L0,120 Z',
  'M0,50 C160,90 300,100 480,70 C660,40 780,20 960,50 C1140,80 1300,96 1440,70 L1440,120 L0,120 Z',
];

/**
 * Organic wavy section divider (never a straight line).
 * position="top": placed right BEFORE a colored block (the color fills the bottom).
 * position="bottom": placed right AFTER it (the color fills the top).
 */
export default function WaveDivider({ color = 'cream', variant = 0, position = 'top', className }) {
  return (
    <div
      className={cn(
        'pointer-events-none relative leading-[0]',
        position === 'top' ? '-mb-px' : '-mt-px rotate-180',
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-12 w-full sm:h-16 lg:h-20">
        <path d={WAVES[variant % WAVES.length]} fill={colorValue(color)} />
      </svg>
    </div>
  );
}
