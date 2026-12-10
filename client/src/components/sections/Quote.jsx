import { motion } from 'framer-motion';
import Highlight from '../ui/Highlight';
import { getBlob } from '../../lib/blob';
import { STATIC_MOTION } from '../../lib/motion';

/**
 * The adult (big shape) and the child (small shape) joined by a bridge of notes:
 * the idea of the quote, drawn.
 */
function BridgeIllustration() {
  return (
    <svg viewBox="0 0 320 260" className="h-auto w-full" aria-hidden="true" focusable="false">
      <g style={{ mixBlendMode: 'multiply' }}>
        <path d={getBlob(0)} transform="translate(0 50) scale(0.95)" fill="#F9E4A0" />
        <path d={getBlob(5)} transform="translate(196 118) scale(0.6)" fill="#FDB0B8" fillOpacity="0.9" />
      </g>
      {/* The bridge */}
      <path
        d="M95 92 C 140 10, 230 20, 262 120"
        fill="none"
        stroke="#8DCBEA"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="2 12"
      />
      <text x="128" y="52" fontSize="26" fill="#4A4A4A" opacity="0.75">♪</text>
      <text x="186" y="40" fontSize="22" fill="#F7838F">♫</text>
      <text x="236" y="76" fontSize="20" fill="#4A4A4A" opacity="0.6">♩</text>
    </svg>
  );
}

export default function Quote() {
  return (
    <section className="relative py-20 sm:py-28" aria-label="Nuestra mirada">
      <div className="container-cuncuna relative z-[2]">
        <motion.figure
          className="card-organic grid items-center gap-10 bg-cuncuna-cream-deep px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16 lg:px-16"
          initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-15% 0px' }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="mx-auto w-full max-w-[16rem] lg:max-w-none">
            <BridgeIllustration />
          </div>

          <div>
            <p className="eyebrow mb-5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-cuncuna-blue-deep" aria-hidden="true" />
              Nuestra mirada
            </p>
            <blockquote>
              <p className="text-[clamp(1.35rem,2.4vw,2rem)] font-medium leading-[1.4] tracking-tight">
                <span className="text-cuncuna-pink-deep" aria-hidden="true">“</span>
                En Cuncuna, la música no es un fin en sí mismo, sino un{' '}
                <Highlight>puente</Highlight> para conectar, acompañar el desarrollo y construir
                herramientas que continúen presentes mucho después de cada encuentro.
                <span className="text-cuncuna-pink-deep" aria-hidden="true">”</span>
              </p>
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-3 text-sm font-semibold text-cuncuna-gray-soft">
              <span className="h-px w-10 bg-cuncuna-gray" aria-hidden="true" />
              Equipo Cuncuna
            </figcaption>
          </div>
        </motion.figure>
      </div>
    </section>
  );
}
