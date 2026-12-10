import { useState } from 'react';
import { motion } from 'framer-motion';
import SectionTitle from '../ui/SectionTitle';
import Highlight from '../ui/Highlight';
import Blob from '../ui/Blob';
import Button from '../ui/Button';
import WhatsAppButton from '../ui/WhatsAppButton';
import WaveDivider from '../ui/WaveDivider';
import { ClockIcon, PinIcon, WhatsAppIcon } from '../ui/Icons';
import { useLocations } from '../../hooks/useLocations';
import { CONDITIONS } from '../../data/conditions';
import { WHATSAPP_MESSAGES } from '../../data/site';

// Enrollments are handled by each venue: the button opens the venue's own WhatsApp
// (Cuncuna's general number only if a venue has none).
const enrollmentMessage = (name) => `Hola! Quiero información para inscribirme en Cuncuna, sede ${name} 😊`;
import { cn } from '../../lib/utils';
import { STATIC_MOTION } from '../../lib/motion';

const ease = [0.45, 0, 0.55, 1];
const BG = { yellow: 'bg-cuncuna-yellow', pink: 'bg-cuncuna-pink', blue: 'bg-cuncuna-blue' };

/** Condition card: tap (or hover) fills the heart with a little beat. */
function ConditionItem({ text, index }) {
  const [liked, setLiked] = useState(false);
  const [hover, setHover] = useState(false);
  const filled = liked || hover;
  return (
    <motion.li
      initial={STATIC_MOTION ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease, delay: (index % 2) * 0.12 }}
    >
      <motion.button
        type="button"
        onClick={() => setLiked((v) => !v)}
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        whileHover={{ y: -4, scale: 1.02, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
        whileTap={{ scale: 0.97 }}
        aria-pressed={liked}
        className={cn(
          'flex h-full w-full items-start gap-4 rounded-[1.75rem] p-5 text-left transition-colors duration-300',
          liked ? 'bg-cuncuna-pink-light shadow-soft' : 'bg-white/80 hover:bg-white hover:shadow-soft'
        )}
      >
        <motion.svg
          viewBox="0 0 24 24"
          className="h-7 w-7 shrink-0 text-cuncuna-pink-dark"
          aria-hidden="true"
          animate={liked ? { scale: [1, 1.35, 0.9, 1.1, 1] } : { scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <path
            d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.9 1.4-1.8 2.8-2.9 4.8-2.9 3.2 0 5.6 3.1 4.4 6.6C19.5 15.9 12 20.5 12 20.5Z"
            fill={filled ? '#F7838F' : 'transparent'}
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
            style={{ transition: 'fill 300ms ease' }}
          />
        </motion.svg>
        <span className="leading-relaxed">{text}</span>
      </motion.button>
    </motion.li>
  );
}

export default function Enrollment() {
  const locations = useLocations();
  return (
    <section id="inscripciones" className="relative" aria-labelledby="enrollment-title">
      <WaveDivider color="yellow-light" variant={1} position="top" />
      <div className="relative overflow-hidden bg-cuncuna-yellow-light py-20 sm:py-28">
        <Blob shape={3} color="pink" className="absolute -right-32 bottom-10 h-96 w-96" opacity={0.35} />

        <div className="container-cuncuna relative z-[2]">
          <SectionTitle
            eyebrow="Inscripciones"
            dot="yellow"
            title={
              <span id="enrollment-title">
                Elegí tu sede y <Highlight>sumate</Highlight>
              </span>
            }
            subtitle="Grupos reducidos por edad, para que cada peque participe a su manera."
          />
          <p className="mt-6 inline-flex max-w-2xl items-start gap-3 rounded-2xl bg-white/80 px-5 py-3 text-sm font-medium shadow-sm">
            <span aria-hidden="true">💬</span>
            <span>Las inscripciones se realizan directamente con cada espacio. Elegí tu sede y escribiles por WhatsApp.</span>
          </p>

          <div className="mt-10 grid max-w-5xl gap-8 md:grid-cols-2">
            {(locations || []).map((loc, i) => (
              <motion.article
                key={loc._id || loc.id}
                className={cn('relative flex flex-col overflow-hidden bg-white p-7 shadow-soft transition-shadow duration-300 hover:shadow-bubble sm:p-8', i % 2 ? 'card-organic-2' : 'card-organic')}
                whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
                initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.8, ease, delay: i * 0.12 }}
              >
                <span className={cn('absolute -right-10 -top-10 h-28 w-28 rounded-blob opacity-80', BG[loc.color])} aria-hidden="true" />
                <h3 className="relative max-w-[80%] text-xl font-bold">{loc.name}</h3>
                <ul className="relative mt-5 flex-1 space-y-3 text-sm">
                  {loc.address && (
                    <li className="flex gap-3">
                      <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-cuncuna-pink-dark" />
                      <span>{loc.address}</span>
                    </li>
                  )}
                  <li className="flex gap-3">
                    <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-cuncuna-pink-dark" />
                    {loc.schedule?.length ? (
                      <span>
                        {loc.schedule.map((s, j) => (
                          <span key={j} className="block">
                            {s}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span>Días y horarios variables: consultanos y te pasamos los grupos disponibles.</span>
                    )}
                  </li>
                  {(loc.inscriptionContact || loc.inscriptionPhone) && (
                    <li className="flex gap-3">
                      <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-whatsapp-dark" />
                      <span>
                        <span className="block font-semibold">
                          Inscripciones{loc.inscriptionContact ? `: ${loc.inscriptionContact}` : ''}
                        </span>
                        {loc.inscriptionPhone && <span className="block text-cuncuna-gray-soft">{loc.inscriptionPhone}</span>}
                      </span>
                    </li>
                  )}
                  {loc.ages && (
                    <li className="flex gap-3">
                      <span className="w-5 shrink-0 text-center" aria-hidden="true">
                        🧸
                      </span>
                      <span>
                        <span className="sr-only">Edades: </span>
                        {loc.ages}
                      </span>
                    </li>
                  )}
                </ul>
                <div className="relative mt-6 flex flex-wrap gap-3">
                  <WhatsAppButton
                    number={loc.inscriptionWhatsapp || undefined}
                    message={loc.inscriptionWhatsapp ? enrollmentMessage(loc.name) : WHATSAPP_MESSAGES.enrollment(loc.name)}
                    size="sm"
                    aria-label={`Quiero inscribirme en ${loc.name}: escribir por WhatsApp${loc.inscriptionContact ? ` a ${loc.inscriptionContact}` : ''}`}
                  >
                    Quiero inscribirme
                  </WhatsAppButton>
                  {loc.mapsUrl && (
                    <Button href={loc.mapsUrl} external variant="outline" size="sm" aria-label={`Ver ${loc.name} en Google Maps`}>
                      Ver mapa
                    </Button>
                  )}
                </div>
              </motion.article>
            ))}
          </div>

          {/* Workshop conditions */}
          <div className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <h3 className="text-3xl font-bold sm:text-4xl">Condiciones del taller</h3>
              <p className="text-body mt-4 max-w-sm">Pequeños acuerdos para que cada encuentro sea cálido, tranquilo y de todos.</p>
              <p className="mt-3 text-sm text-cuncuna-gray-soft">Tocá cada corazón para marcar que lo leíste 💗</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {CONDITIONS.map((c, i) => (
                <ConditionItem key={c} text={c} index={i} />
              ))}
            </ul>
          </div>
        </div>
      </div>
      <WaveDivider color="yellow-light" variant={2} position="bottom" />
    </section>
  );
}
