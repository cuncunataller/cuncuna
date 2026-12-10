import { useEffect, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import Logo from '../ui/Logo';
import Blob from '../ui/Blob';
import WhatsAppButton from '../ui/WhatsAppButton';
import { NAV_LINKS, WHATSAPP_MESSAGES } from '../../data/site';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { cn, scrollToSection } from '../../lib/utils';
import { buildWhatsAppLink } from '../../lib/whatsapp';

const SECTION_IDS = NAV_LINKS.map((l) => l.id);

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const isSmall = useMediaQuery('(max-width: 639px)');
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40));

  // Lock scroll + Escape to close the mobile menu.
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    // wait for the menu to close before scrolling (mobile)
    setTimeout(() => scrollToSection(id), open ? 50 : 0);
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <>
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-in-out',
        scrolled ? 'bg-cuncuna-cream/90 py-2 shadow-[0_8px_30px_-20px_rgba(74,74,74,0.4)] backdrop-blur-md' : 'bg-cuncuna-cream py-4'
      )}
    >
      <nav className="container-cuncuna flex items-center justify-between gap-4" aria-label="Navegación principal">
        <a href="#inicio" onClick={(e) => go(e, 'inicio')} className="shrink-0 rounded-xl" aria-label="Cuncuna – ir al inicio">
          <Logo height={scrolled ? (isSmall ? 52 : 64) : isSmall ? 64 : 100} />
        </a>

        <ul className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.slice(1).filter((l) => !l.mobileOnly).map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                onClick={(e) => go(e, link.id)}
                aria-current={active === link.id ? 'true' : undefined}
                className={cn(
                  'nav-link relative whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors duration-300',
                  // Brand colors only: active = pink pill, hover = blue pill (no red anywhere).
                  active === link.id
                    ? 'text-cuncuna-gray-dark'
                    : 'text-cuncuna-gray-soft hover:bg-cuncuna-blue hover:text-cuncuna-gray-dark active:bg-cuncuna-blue'
                )}
              >
                {active === link.id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-full bg-cuncuna-pink"
                    transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                  />
                )}
                {link.shortLabel || link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <WhatsAppButton messageKey="navbar" variant="primary" size="sm" showIcon={false} className="px-5">
            Inscribite
          </WhatsAppButton>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 shadow-bubble xl:hidden"
          >
            <span className="relative block h-4 w-5" aria-hidden="true">
              <span
                className={cn(
                  'absolute left-0 top-0 h-0.5 w-5 rounded bg-cuncuna-gray-dark transition-transform duration-300',
                  open && 'translate-y-[7px] rotate-45'
                )}
              />
              <span
                className={cn(
                  'absolute left-0 top-[7px] h-0.5 w-5 rounded bg-cuncuna-gray-dark transition-opacity duration-200',
                  open && 'opacity-0'
                )}
              />
              <span
                className={cn(
                  'absolute left-0 top-[14px] h-0.5 w-5 rounded bg-cuncuna-gray-dark transition-transform duration-300',
                  open && '-translate-y-[7px] -rotate-45'
                )}
              />
            </span>
          </button>
        </div>
      </nav>
    </header>

      {/* Mobile menu (outside <header>: its backdrop-filter would trap position:fixed) */}
      {open && (
          <div
            id="mobile-menu"
            className="fixed inset-0 z-[35] overflow-y-auto overflow-x-hidden bg-cuncuna-cream [scrollbar-width:none] xl:hidden [&::-webkit-scrollbar]:hidden"
          >
            {/* Decorative blobs clipped inside the menu (they caused sideways scroll) */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <Blob shape={2} color="yellow" className="absolute -left-24 top-10 h-72 w-72" />
            <Blob shape={5} color="pink" className="absolute -right-20 bottom-24 h-80 w-80" />
            <Blob shape={1} color="blue" className="absolute left-1/3 top-1/2 h-48 w-48" opacity={0.6} />
            </div>

            <ul className="relative flex min-h-full flex-col justify-center px-8 pb-20 pt-20">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => go(e, link.id)}
                    className={cn(
                      'nav-link -mx-4 inline-block rounded-full px-4 py-[0.55svh] text-[clamp(1.15rem,3.6svh,1.6rem)] font-semibold leading-tight text-cuncuna-gray-dark transition-colors sm:text-4xl',
                      active === link.id ? 'bg-cuncuna-pink' : 'hover:bg-cuncuna-blue active:bg-cuncuna-blue'
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="mt-6">
                <a
                  href={buildWhatsAppLink(undefined, WHATSAPP_MESSAGES.navbar)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex rounded-full bg-cuncuna-pink px-6 py-3 font-semibold"
                >
                  Inscribite por WhatsApp 🎶
                </a>
              </li>
            </ul>
          </div>
        )}
    </>
  );
}
