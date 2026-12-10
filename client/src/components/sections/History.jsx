import { motion } from 'framer-motion';
import Blob from '../ui/Blob';
import WaveDivider from '../ui/WaveDivider';
import WhatsAppButton from '../ui/WhatsAppButton';
import Highlight from '../ui/Highlight';
import {
  HISTORY_ANNIVERSARY,
  HISTORY_CHAPTERS,
  HISTORY_CLOSING,
  HISTORY_EPILOGUE,
  HISTORY_NAME_ORIGIN,
  HISTORY_SIGNATURE,
} from '../../data/history';
import { cn } from '../../lib/utils';
import { useLogo } from '../../hooks/useMedia';
import { STATIC_MOTION } from '../../lib/motion';

const ease = [0.45, 0, 0.55, 1];

/** Small illustration per page: a big blob (adult) and a small one (child) side by side. */
function PageIllustration({ color, index }) {
  const second = { yellow: 'pink', pink: 'blue', blue: 'yellow' }[color];
  return (
    <div className="relative h-28 w-36 shrink-0" aria-hidden="true">
      <Blob shape={index} color={color} className="absolute left-0 top-0 h-24 w-24" opacity={0.95} />
      <Blob shape={index + 4} color={second} className="absolute bottom-0 right-2 h-14 w-14" opacity={0.95} />
      <span className="absolute right-0 top-1 text-xl text-cuncuna-gray-dark/60">♪</span>
    </div>
  );
}

/** Logo URL trimmed (no empty margins), or the local fallback. */
const logoSrc = (logo) =>
  logo && logo.format !== 'svg'
    ? logo.url.replace('/upload/', '/upload/e_trim/f_auto,q_auto,w_640,c_limit/')
    : logo?.url || '/images/logo-fallback.png';

/** The last page of the story: the founding intention, signed by Pato y Moni. */
function Epilogue() {
  const logo = useLogo();
  const highlight = 'a su propio ritmo';
  const [before] = HISTORY_EPILOGUE.split(highlight);
  const [name, role] = HISTORY_SIGNATURE.split(' – ');

  return (
    <motion.figure
      id="historia-final"
      className="card-organic relative mx-auto w-full max-w-6xl overflow-hidden border border-cuncuna-pink/60 bg-gradient-to-br from-cuncuna-pink-light via-[#FFF3F0] to-cuncuna-yellow-light"
      initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.8, ease }}
    >
      <div className="grid items-center lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Visual: the Cuncuna logo over watercolor blobs (contained, never cropped) */}
        <div className="relative flex items-center justify-center px-10 pb-2 pt-12 sm:px-16 lg:py-16 lg:pl-14 lg:pr-0">
          <div className="relative aspect-square w-full max-w-[15rem] lg:max-w-[20rem]">
            <Blob shape={3} color="yellow" blend={false} className="absolute -right-[6%] -top-[5%] h-full w-full" opacity={0.8} />
            <Blob shape={6} color="pink" blend={false} className="absolute -bottom-[6%] -left-[6%] h-[55%] w-[55%]" opacity={0.8} />
            {/* Light organic card under the logo so its colors stay clean */}
            <div className="absolute inset-[4%] rounded-blob bg-cuncuna-cream shadow-soft" />
            <motion.img
              src={logoSrc(logo)}
              alt="Cuncuna – Play & Music"
              loading="lazy"
              className="absolute inset-[16%] z-[1] h-[68%] w-[68%] object-contain mix-blend-multiply"
              animate={STATIC_MOTION ? undefined : { y: [0, -8, 0], rotate: [0, -2, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </div>

        {/* Letter */}
        <div className="px-7 pb-12 pt-8 sm:px-14 lg:py-16 lg:pl-6 lg:pr-16">
          <p className="eyebrow mb-5 !text-cuncuna-pink-dark">
            <span className="inline-block h-px w-8 bg-cuncuna-pink-dark" aria-hidden="true" />
            Y la historia continúa…
          </p>
          <blockquote className="text-[clamp(1.3rem,2.3vw,1.85rem)] font-medium leading-[1.5] tracking-tight">
            <span className="mr-1 font-bold text-cuncuna-pink-deep" aria-hidden="true">
              “
            </span>
            {before}
            <span className="font-bold">
              <Highlight>{highlight}</Highlight>
            </span>
            .
          </blockquote>

          <figcaption className="mt-8 flex items-center gap-4 border-t border-cuncuna-gray-dark/10 pt-6">
            <span>
              <span className="block text-lg font-bold italic">{name}</span>
              {role && <span className="block text-sm text-cuncuna-gray-soft">{role}</span>}
            </span>
          </figcaption>

          <div className="mt-8">
            <WhatsAppButton messageKey="history" size="lg">
              Sé parte de esta historia
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </motion.figure>
  );
}

/** A storybook page: calm, readable, gently fading in. */
function StoryPage({ chapter, index, pageNumber }) {
  const fromLeft = index % 2 === 0;
  return (
    <motion.article
      className={cn('relative mx-auto w-full max-w-3xl', fromLeft ? 'lg:mr-[12%]' : 'lg:ml-[12%]')}
      initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.8, ease }}
    >
      <div className="story-page relative rounded-[2rem] border border-cuncuna-gray/25 p-7 shadow-soft sm:p-10">
        {/* Book spine shadow */}
        <span
          className={cn(
            'pointer-events-none absolute inset-y-6 w-3 rounded-full bg-gradient-to-r from-cuncuna-gray/20 to-transparent',
            fromLeft ? 'left-0' : 'right-0 rotate-180'
          )}
          aria-hidden="true"
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cuncuna-gray-soft">{chapter.chapter}</p>
            <h3 className="mt-1 text-2xl font-bold sm:text-3xl">{chapter.title}</h3>
          </div>
          <PageIllustration color={chapter.color} index={index} />
        </div>
        <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-cuncuna-gray-dark/85">
          {chapter.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? 'drop-cap' : undefined}>
              {p}
            </p>
          ))}
        </div>
        <p className="mt-8 text-center text-xs font-medium text-cuncuna-gray-soft" aria-hidden="true">
          — {pageNumber} —
        </p>
      </div>
    </motion.article>
  );
}

function NameOrigin() {
  return (
    <motion.aside
      className="relative mx-auto w-full max-w-4xl"
      initial={STATIC_MOTION ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-15% 0px' }}
      transition={{ duration: 0.8, ease }}
      aria-labelledby="name-origin-title"
    >
      <div className="card-organic relative overflow-hidden bg-cuncuna-yellow p-8 sm:p-12">
        <Blob shape={3} color="pink" className="absolute -right-10 -top-10 h-44 w-44" opacity={0.5} />
        {/* Little yellow caterpillar */}
        <svg viewBox="0 0 160 60" className="relative mb-4 h-12 w-40" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={20 + i * 24} cy={i % 2 ? 34 : 30} r="14" fill={i === 4 ? '#F4CE5C' : '#FBF8F3'} stroke="#4A4A4A" strokeWidth="2" />
          ))}
          <circle cx="122" cy="26" r="2.2" fill="#4A4A4A" />
          <path d="M126 18 q6 -12 12 -10 M118 17 q0 -12 6 -14" stroke="#4A4A4A" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
        <p className="eyebrow mb-3 !text-cuncuna-gray-dark/70">El origen del nombre</p>
        <h3 id="name-origin-title" className="text-2xl font-bold sm:text-3xl">
          {HISTORY_NAME_ORIGIN.title}
        </h3>
        <p className="relative mt-4 text-lg leading-relaxed">{HISTORY_NAME_ORIGIN.text}</p>
        <p className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold">
          🎵 La cuncuna amarilla · Mazapán
        </p>
      </div>
    </motion.aside>
  );
}

function Anniversary() {
  return (
    <motion.div
      className="relative mx-auto grid w-full max-w-5xl items-center gap-8 md:grid-cols-[auto_1fr]"
      initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-15% 0px' }}
      transition={{ duration: 0.8, ease }}
    >
      <div className="relative mx-auto h-64 w-64 sm:h-72 sm:w-72">
        <Blob shape={1} color="pink" className="absolute inset-0 h-full w-full" opacity={0.9} />
        <Blob shape={6} color="blue" className="absolute -bottom-2 -right-4 h-28 w-28" opacity={0.9} />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[7rem] font-bold leading-none tracking-tighter sm:text-[8.5rem]">10</span>
          <span className="-mt-2 text-xl font-semibold">años</span>
        </div>
      </div>
      <div>
        <p className="text-display-sm font-bold">
          En 2027 <Highlight>cumplimos</Highlight> 10 años
        </p>
        <p className="text-body mt-4">{HISTORY_ANNIVERSARY}</p>
      </div>
    </motion.div>
  );
}

export default function History() {
  return (
    <section id="historia" className="relative" aria-labelledby="history-title">
      <WaveDivider color="blue" variant={1} position="top" />
      <div className="relative bg-cuncuna-blue py-20 sm:py-28">
        <div className="container-cuncuna relative z-[2] text-center">
          <p className="eyebrow mb-4 justify-center !text-cuncuna-gray-dark/70">Un cuento con final abierto</p>
          <h2 id="history-title" className="mx-auto max-w-3xl text-display font-bold">
            Nuestra <Highlight>historia</Highlight>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-cuncuna-gray-dark/80">
            Había una vez una mamá que buscaba un lugar para jugar con su hijo… Pasá las páginas.
          </p>
        </div>
      </div>
      <WaveDivider color="blue" variant={2} position="bottom" />

      <div className="container-cuncuna relative z-[2] flex flex-col gap-16 py-20 sm:gap-24 sm:py-24">
        {HISTORY_CHAPTERS.slice(0, 2).map((c, i) => (
          <StoryPage key={c.id} chapter={c} index={i} pageNumber={i + 1} />
        ))}
        <NameOrigin />
        {HISTORY_CHAPTERS.slice(2).map((c, i) => (
          <StoryPage key={c.id} chapter={c} index={i + 2} pageNumber={i + 3} />
        ))}
        <Anniversary />
        {HISTORY_CLOSING.map((c, i) => (
          <StoryPage key={c.id} chapter={c} index={i + 1} pageNumber={i + 4} />
        ))}

        <Epilogue />
      </div>
    </section>
  );
}
