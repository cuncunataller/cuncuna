import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { NAV_LINKS } from '../../data/site';
import { scrollToSection } from '../../lib/utils';

const NAV_OFFSET = 100;

/** Next section below the current scroll position (by the nav anchors). */
function nextTarget() {
  for (const { id } of NAV_LINKS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top > NAV_OFFSET + 10) return id;
  }
  return null;
}

const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/**
 * Single round button (bottom-left, same style as the WhatsApp one).
 * Points DOWN while you go through the page (jumps to the next section)
 * and flips UP when you reach the end (back to the top).
 */
export default function ScrollArrows() {
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      setAtEnd(window.scrollY > bottom - 300);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const onClick = () => {
    if (atEnd) {
      window.scrollTo({ top: 0, behavior: smooth() });
      return;
    }
    const id = nextTarget();
    if (id) scrollToSection(id);
    else window.scrollTo({ top: document.documentElement.scrollHeight, behavior: smooth() });
  };

  const label = atEnd ? 'Volver al inicio' : 'Bajar a la siguiente sección';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="fixed bottom-4 left-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark shadow-bubble transition-transform duration-300 hover:scale-105 hover:bg-cuncuna-pink-deep active:scale-95 sm:bottom-6 sm:left-6"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <motion.span animate={{ rotate: atEnd ? 180 : 0 }} transition={{ duration: 0.4, ease: 'easeInOut' }} className="flex">
        {/* Full arrow (shaft + head) pointing down; rotates to point up */}
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v15" />
          <path d="m5.5 12.5 6.5 6.5 6.5-6.5" />
        </svg>
      </motion.span>
    </button>
  );
}
