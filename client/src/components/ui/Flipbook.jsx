import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { cn } from '../../lib/utils';

const TURN_MS = 850; // same as the .book-leaf animation in index.css
const PAPER = '#FFFDF8';

/**
 * A real-feeling book.
 * - Computer (≥1024px): open book with two pages side by side. The page you turn
 *   rotates over the spine and lands on the left, so you keep seeing what you read.
 * - Phone / tablet: one page at a time, turning over its left edge.
 * Closed, only the cover is shown (centered). Arrows, swipe, ← → keys, index and dots.
 *
 * Props:
 *  - cover: node (sheet 0)
 *  - pages: nodes (each fills its sheet: give it its own background)
 *  - titles: optional page titles, enables the index
 *  - aspect: optional width/height of every page (image books); otherwise text pages with a min height
 *  - toolbar: optional node shown next to the index while the book is open
 *  - label: accessible name
 */
export default function Flipbook({ cover, pages, titles, aspect, toolbar, closedExtra, label = 'Libro', onOpenChange, startOpen = false, autoOpen = false, stickyControls = false }) {
  const reduce = useReducedMotion();
  const spread = useMediaQuery('(min-width: 1024px)');
  const N = pages.length;
  const LAST = spread ? Math.ceil(N / 2) : N; // last position (spreads or pages); 0 = closed

  const [pos, setPos] = useState(startOpen ? 1 : 0); // startOpen: begins on the first pages (e.g. inside the material viewer)
  const [turn, setTurn] = useState(null); // { from, to, dir }
  const [showIndex, setShowIndex] = useState(false);
  const rootRef = useRef(null);
  const inView = useRef(false);
  const touch = useRef(null);
  const wasSpread = useRef(spread);

  // Keep the same page when switching between phone and computer layouts.
  useEffect(() => {
    if (wasSpread.current === spread) return;
    setTurn(null);
    setPos((p) => (p === 0 ? 0 : spread ? Math.ceil(p / 2) : p * 2 - 1));
    wasSpread.current = spread;
  }, [spread]);

  const go = useCallback(
    (to) => {
      if (turn || to < 0 || to > LAST || to === pos) return;
      setShowIndex(false);
      if (reduce) setPos(to);
      else setTurn({ from: pos, to, dir: to > pos ? 1 : -1 });
    },
    [turn, pos, LAST, reduce]
  );
  // autoOpen: shows the cover for a moment and opens by itself (e.g. when a material is opened).
  const [autoDone, setAutoDone] = useState(false);
  useEffect(() => {
    if (!autoOpen || autoDone) return undefined;
    const t = setTimeout(() => {
      setAutoDone(true);
      go(1);
    }, 900);
    return () => clearTimeout(t);
  }, [autoOpen, autoDone, go]);

  const next = useCallback(() => go(pos < LAST ? pos + 1 : 0), [go, pos, LAST]);
  const prev = useCallback(() => go(pos - 1), [go, pos]);
  const goToPage = (p) => go(spread ? Math.ceil(p / 2) : p); // p: 1..N

  // End of a turn (timer = CSS animation; animationend is not always fired).
  useEffect(() => {
    if (!turn) return undefined;
    const t = setTimeout(() => {
      setPos(turn.to);
      setTurn(null);
      const el = rootRef.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, TURN_MS);
    return () => clearTimeout(t);
  }, [turn]);

  const current = turn ? turn.to : pos;
  const open = current > 0;
  useEffect(() => onOpenChange?.(open), [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard ← → while the book is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const onKey = (e) => {
      // Not while a material viewer (or any dialog) is open on top.
      if (!inView.current || /input|textarea|select/i.test(e.target.tagName)) return;
      // A dialog on top (e.g. the material viewer) only lets the book inside it react.
      const dialog = document.querySelector('[aria-modal="true"]');
      if (dialog && !dialog.contains(rootRef.current)) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'Escape') setShowIndex(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      io.disconnect();
      window.removeEventListener('keydown', onKey);
    };
  }, [next, prev]);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
  };

  /* ── Sheets ── */
  const sheetStyle = aspect ? { aspectRatio: aspect } : undefined;
  const minH = aspect ? '' : 'min-h-[34rem] lg:min-h-[38rem]';

  // n: 0 = cover, 1..N = pages, otherwise blank paper.
  const content = (n) => (n === 0 ? cover : n >= 1 && n <= N ? pages[n - 1] : null);

  const sheet = (n, side, live) => {
    const node = content(n);
    return (
      <div
        className={cn(
          'relative h-full overflow-hidden',
          minH,
          side === 'left' ? 'rounded-l-[1.5rem] rounded-r-sm' : 'rounded-l-sm rounded-r-[1.5rem]'
        )}
        style={{ ...sheetStyle, background: PAPER }}
        aria-hidden={live ? undefined : 'true'}
        {...(live ? {} : { inert: '' })}
      >
        {node}
        {/* Fold of the paper next to the spine */}
        <span
          className={cn(
            'pointer-events-none absolute inset-y-0 z-[2] w-8',
            side === 'left' ? 'right-0 bg-gradient-to-l' : 'left-0 bg-gradient-to-r',
            'from-black/[0.13] via-black/[0.04] to-transparent'
          )}
          aria-hidden="true"
        />
        {n >= 1 && n <= N && (
          <span
            className={cn('absolute bottom-3 z-[3] text-xs font-semibold text-cuncuna-gray-dark/45', side === 'left' ? 'left-5' : 'right-5')}
            aria-hidden="true"
          >
            {n}
          </span>
        )}
      </div>
    );
  };

  // Which sheet goes where (spread k shows pages 2k-1 | 2k; k = 0 shows the cover on the right).
  const L = (k) => (k === 0 ? null : 2 * k - 1);
  const R = (k) => (k === 0 ? 0 : 2 * k);

  let under; // { left, right } or { single }
  let leaf = null; // { front, back }
  if (spread) {
    if (turn) {
      under = turn.dir > 0 ? { left: L(turn.from), right: R(turn.to) } : { left: L(turn.to), right: R(turn.from) };
      leaf = turn.dir > 0 ? { front: R(turn.from), back: L(turn.to) } : { front: R(turn.to), back: L(turn.from) };
    } else under = { left: L(pos), right: R(pos) };
  } else if (turn) {
    under = { single: turn.dir > 0 ? turn.to : turn.from };
    leaf = { front: turn.dir > 0 ? turn.from : turn.to, back: null };
  } else under = { single: pos };

  // Closed on a computer: shift the book so the cover sits in the middle.
  const shift = spread && current === 0 ? '-25%' : '0%';
  const edges = (side) =>
    side === 'left'
      ? '-3px 3px 0 -1px #FFFDF8, -4px 4px 0 -1px #E9DFD0, -7px 7px 0 -2px #FFFDF8, -8px 8px 0 -2px #E9DFD0'
      : '3px 3px 0 -1px #FFFDF8, 4px 4px 0 -1px #E9DFD0, 7px 7px 0 -2px #FFFDF8, 8px 8px 0 -2px #E9DFD0';

  const visiblePages = spread ? [L(current), R(current)].filter((n) => n && n <= N) : current ? [current] : [];
  const progress = !open ? '' : visiblePages.length > 1 ? `${visiblePages[0]}–${visiblePages[1]} / ${N}` : `${visiblePages[0] || N} / ${N}`;

  const slot = (key, n, side, className) =>
    n === null || n === undefined ? (
      <div key={key} className={className} aria-hidden="true" />
    ) : (
      <div key={key} className={cn('relative', className)} style={{ boxShadow: `${edges(side)}, 0 26px 50px -26px rgba(74,74,74,0.4)`, borderRadius: side === 'left' ? '1.5rem 0.125rem 0.125rem 1.5rem' : '0.125rem 1.5rem 1.5rem 0.125rem' }}>
        {sheet(n, side, !turn)}
      </div>
    );

  return (
    <div ref={rootRef} className="scroll-mt-28" role="region" aria-label={label}>
      {/* Toolbar (open book) */}
      <div className={cn('mb-4 flex min-h-[2.75rem] flex-wrap items-center justify-between gap-3', !open && 'invisible')} aria-hidden={!open || undefined}>
        {titles ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowIndex((v) => !v)}
              aria-expanded={showIndex}
              tabIndex={open ? undefined : -1}
              className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold shadow-bubble"
            >
              ☰ Índice
            </button>
            {showIndex && (
              <ol className="absolute left-0 top-full z-30 mt-2 w-[min(22rem,calc(100vw-2.5rem))] space-y-1 rounded-3xl bg-white p-3 shadow-soft">
                {titles.map((t, i) => (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => goToPage(i + 1)}
                      aria-current={visiblePages.includes(i + 1) ? 'page' : undefined}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-2xl px-3 py-2 text-left text-sm transition-colors',
                        visiblePages.includes(i + 1) ? 'bg-cuncuna-yellow-light font-semibold' : 'hover:bg-cuncuna-cream'
                      )}
                    >
                      <span className="w-5 shrink-0 text-cuncuna-gray-soft">{i + 1}</span>
                      <span>{t}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ) : (
          <span />
        )}
        {toolbar}
      </div>

      {/* The book */}
      <div className="overflow-visible" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div
          className={cn('grid', spread ? 'grid-cols-2' : 'grid-cols-1', '[&>*]:row-start-1')}
          style={{
            perspective: '2600px',
            transform: `translateX(${shift})`,
            transition: reduce ? undefined : `transform ${TURN_MS}ms cubic-bezier(0.45, 0.05, 0.3, 1)`,
          }}
        >
          {spread ? (
            <>
              {slot(`l-${under.left}`, under.left, 'left', 'col-start-1')}
              {slot(`r-${under.right}`, under.right, 'right', 'col-start-2')}
            </>
          ) : (
            slot(`s-${under.single}`, under.single, 'right', cn('col-start-1', reduce && 'animate-page-in'))
          )}

          {leaf && (
            <div
              className={cn(
                'book-leaf pointer-events-none relative z-10',
                spread ? 'col-start-2' : 'col-start-1',
                turn.dir > 0 ? 'turn-forward' : 'turn-backward'
              )}
              aria-hidden="true"
            >
              <div className="book-face relative h-full">
                {sheet(leaf.front, 'right')}
                <span className="book-shade pointer-events-none absolute inset-0 z-[4] rounded-r-[1.5rem] bg-gradient-to-l from-black/20 via-black/5 to-transparent" />
              </div>
              <div className="book-face book-face-back absolute inset-0">
                {leaf.back ? (
                  sheet(leaf.back, 'left')
                ) : (
                  <div className="h-full rounded-l-[1.5rem] rounded-r-sm" style={{ background: PAPER }} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      {open && (
        <div
          className={cn(
            'mt-7 flex items-center justify-between gap-3',
            // Inside a scrolling viewer the arrows stay at hand while reading a long page.
            stickyControls && 'sticky bottom-2 z-20 rounded-full bg-white/95 px-2 py-2 shadow-soft backdrop-blur'
          )}
        >
          <button
            type="button"
            onClick={prev}
            aria-label={current === 1 ? 'Cerrar el libro' : 'Página anterior'}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-bubble transition hover:bg-cuncuna-blue"
          >
            ←
          </button>
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-semibold" aria-live="polite">
              {progress}
            </p>
            {N <= 30 && !(stickyControls && !spread) && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {pages.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goToPage(i + 1)}
                    aria-label={`Ir a la página ${i + 1}${titles ? `: ${titles[i]}` : ''}`}
                    aria-current={visiblePages.includes(i + 1) ? 'page' : undefined}
                    className="flex h-6 items-center justify-center px-0.5"
                  >
                    <span
                      className={cn(
                        'block h-2.5 rounded-full transition-all',
                        visiblePages.includes(i + 1) ? 'w-7 bg-cuncuna-pink-deep' : 'w-2.5 bg-cuncuna-gray/50'
                      )}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label={current === LAST ? 'Cerrar el libro' : 'Página siguiente'}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-bubble transition hover:bg-cuncuna-blue"
          >
            {current === LAST ? '✓' : '→'}
          </button>
        </div>
      )}
      {open && <p className="mt-3 text-center text-xs text-cuncuna-gray-soft lg:hidden">Deslizá la hoja para pasar de página</p>}

      {/* Closed: open button under the cover (the cover itself can have its own buttons too) */}
      {!open && (
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => go(1)}
            className="inline-flex items-center gap-2 rounded-full bg-cuncuna-pink px-7 py-3.5 font-semibold shadow-bubble transition-colors hover:bg-cuncuna-pink-deep"
          >
            📖 Abrir el libro
          </button>
          {closedExtra}
        </div>
      )}
    </div>
  );
}
