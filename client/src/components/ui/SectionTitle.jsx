import { motion } from 'framer-motion';
import { STATIC_MOTION } from '../../lib/motion';
import { cn } from '../../lib/utils';

export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeInOut' } },
};

/** Section heading: eyebrow + big title (h2) + optional subtitle. */
export default function SectionTitle({ eyebrow, title, subtitle, align = 'left', className, as: Tag = 'h2', dot = 'pink' }) {
  const dotColor = { pink: 'bg-cuncuna-pink-deep', blue: 'bg-cuncuna-blue-deep', yellow: 'bg-cuncuna-yellow-deep' }[dot];
  return (
    <motion.header
      variants={fadeUp}
      initial={STATIC_MOTION ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      className={cn('relative z-[2] max-w-3xl', align === 'center' && 'mx-auto text-center', className)}
    >
      {eyebrow && (
        <p className="eyebrow mb-4">
          <span className={cn('inline-block h-2.5 w-2.5 rounded-full', dotColor)} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <Tag className="text-display-sm font-bold">{title}</Tag>
      {subtitle && <p className="text-body mt-5">{subtitle}</p>}
    </motion.header>
  );
}
