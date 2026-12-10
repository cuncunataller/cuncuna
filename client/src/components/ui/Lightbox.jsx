import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CloseIcon, ChevronIcon } from './Icons';
import { getSrcSet, getVideoPoster, getVideoUrl, transformUrl } from '../../lib/cloudinary';

/** Accessible lightbox for images & videos (Esc closes, arrows navigate). */
export default function Lightbox({ items, index, onClose, onChange }) {
  const closeRef = useRef(null);
  const open = index !== null && index !== undefined && items[index];
  const item = open ? items[index] : null;

  const go = useCallback(
    (dir) => onChange((index + dir + items.length) % items.length),
    [index, items.length, onChange]
  );

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previousFocus?.focus?.();
    };
  }, [open, onClose, go]);

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-cuncuna-gray-dark/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={item.alt || 'Vista ampliada'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={onClose}
        >
          <motion.div
            key={item._id || index}
            className="relative max-h-[85vh] w-full max-w-5xl"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {item.resourceType === 'video' ? (
              <video
                src={getVideoUrl(item.url)}
                poster={getVideoPoster(item.url, 1200)}
                controls
                playsInline
                preload="metadata"
                className="mx-auto max-h-[85vh] w-auto max-w-full rounded-[2rem] bg-black"
              />
            ) : (
              <img
                src={transformUrl(item.url, { width: 1200, crop: 'limit' })}
                srcSet={getSrcSet(item.url, { widths: [800, 1200, 1600] })}
                sizes="90vw"
                alt={item.alt || 'Foto del taller Cuncuna'}
                className="mx-auto max-h-[85vh] w-auto max-w-full rounded-[2rem] object-contain"
              />
            )}
            {item.alt && <p className="mt-3 text-center text-sm text-white/90">{item.alt}</p>}
          </motion.div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-4 top-4 rounded-full bg-white/90 p-3 text-cuncuna-gray-dark hover:bg-white"
          >
            <CloseIcon />
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
                aria-label="Anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 text-cuncuna-gray-dark hover:bg-white"
              >
                <ChevronIcon direction="left" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
                aria-label="Siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 text-cuncuna-gray-dark hover:bg-white"
              >
                <ChevronIcon />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
