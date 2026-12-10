import { MotionGlobalConfig } from 'framer-motion';

/**
 * Phones and tablets: no animations at all. Sections are visible from the start
 * (no "appear on scroll", which made them show up late) and nothing animates.
 */
export const STATIC_MOTION =
  typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px), (hover: none)').matches;

if (STATIC_MOTION) MotionGlobalConfig.skipAnimations = true;
