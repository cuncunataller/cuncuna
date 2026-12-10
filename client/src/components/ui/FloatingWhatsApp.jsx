import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WhatsAppIcon, CloseIcon } from './Icons';
import { buildWhatsAppLink } from '../../lib/whatsapp';
import { WHATSAPP_MESSAGES, WHATSAPP_NUMBERS } from '../../data/site';

const TOOLTIP_KEY = 'cuncuna-wa-tooltip-dismissed';
const TOOLTIP_DELAY = 9000;

/**
 * Fixed WhatsApp button (bottom-right, every resolution) with a soft pulse,
 * a one-time tooltip per session and a mini menu to choose the number.
 * On mobile it slides away while the contact form is on screen so it never covers it.
 */
export default function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [hidden, setHidden] = useState(false);
  const rootRef = useRef(null);

  // Tooltip after a few seconds (once per session).
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(TOOLTIP_KEY) === '1';
    } catch {
      /* storage unavailable */
    }
    if (dismissed) return undefined;
    const t = setTimeout(() => setShowTooltip(true), TOOLTIP_DELAY);
    return () => clearTimeout(t);
  }, []);

  const dismissTooltip = () => {
    setShowTooltip(false);
    try {
      sessionStorage.setItem(TOOLTIP_KEY, '1');
    } catch {
      /* ignore */
    }
  };

  // Hide on small screens while the contact form is visible.
  useEffect(() => {
    const form = document.getElementById('contact-form');
    if (!form) return undefined;
    const mql = window.matchMedia('(max-width: 767px)');
    const observer = new IntersectionObserver(([entry]) => setHidden(mql.matches && entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  // Close the menu with Escape / outside click.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onClick);
    };
  }, [open]);

  const toggle = () => {
    setOpen((v) => !v);
    dismissTooltip();
  };

  return (
    <motion.div
      ref={rootRef}
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      animate={{ y: hidden ? 120 : 0, opacity: hidden ? 0 : 1 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      aria-hidden={hidden || undefined}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            id="wa-menu"
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="w-[min(18rem,calc(100vw-2rem))] origin-bottom-right overflow-hidden rounded-3xl bg-white p-3 shadow-soft"
          >
            <p className="px-3 pb-2 pt-1 text-sm font-semibold">¿A qué número querés escribir?</p>
            <ul className="space-y-1">
              {WHATSAPP_NUMBERS.map((n) => (
                <li key={n.id}>
                  <a
                    href={buildWhatsAppLink(n.number, WHATSAPP_MESSAGES.floating)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-cuncuna-cream"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark">
                      <WhatsAppIcon className="h-5 w-5" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-sm font-semibold">{n.label}</span>
                      <span className="block text-xs text-cuncuna-gray-soft">{n.display}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative flex items-center gap-3">
        <AnimatePresence>
          {showTooltip && !open && (
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              // Phones: above the button (beside it, it covered the scroll arrow on the left).
              className="absolute bottom-full right-0 mb-3 flex items-center gap-2 whitespace-nowrap rounded-2xl bg-white py-2 pl-4 pr-2 text-sm font-medium shadow-bubble sm:relative sm:bottom-auto sm:right-auto sm:mb-0"
              role="status"
            >
              <button type="button" onClick={toggle} className="text-left">
                ¿Tenés dudas? ¡Escribinos! 💛
              </button>
              <button
                type="button"
                onClick={dismissTooltip}
                aria-label="Cerrar mensaje"
                className="rounded-full p-1 text-cuncuna-gray-soft hover:bg-cuncuna-cream"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
              <span className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 bg-white sm:-right-1.5 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={toggle}
          aria-label={open ? 'Cerrar opciones de WhatsApp' : 'Escribinos por WhatsApp'}
          aria-expanded={open}
          aria-controls="wa-menu"
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark shadow-bubble transition-transform duration-300 hover:scale-105 hover:bg-cuncuna-pink-deep active:scale-95"
        >
          {!open && <span className="absolute inset-0 hidden animate-pulse-ring lg:block rounded-full bg-cuncuna-pink" aria-hidden="true" />}
          {open ? <CloseIcon className="relative h-6 w-6" /> : <WhatsAppIcon className="relative h-8 w-8" />}
        </button>
      </div>
    </motion.div>
  );
}
