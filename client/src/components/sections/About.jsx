import { useState } from 'react';
import { motion } from 'framer-motion';
import Blob from '../ui/Blob';
import Highlight from '../ui/Highlight';
import WhatsAppButton from '../ui/WhatsAppButton';
import Button from '../ui/Button';
import { IllustratedIcon } from '../ui/Icons';
import MaterialViewer from '../ui/MaterialViewer';
import { CONOCE_BOOK } from '../../data/materials';
import { ABOUT_BLOCKS } from '../../data/about';
import { cn } from '../../lib/utils';
import { STATIC_MOTION } from '../../lib/motion';

const ease = [0.45, 0, 0.55, 1];

// Zigzag placement on large screens (12-col grid): two columns, the right one a bit lower.
// No negative margins, so longer texts never overlap the next block.
const LAYOUT = [
  'lg:col-span-6 lg:col-start-1',
  'lg:col-span-6 lg:col-start-7 lg:mt-20',
  'lg:col-span-6 lg:col-start-1',
  'lg:col-span-6 lg:col-start-7 lg:mt-20',
  'lg:col-span-6 lg:col-start-1',
  'lg:col-span-6 lg:col-start-7 lg:mt-20',
];

const BG = {
  yellow: 'bg-cuncuna-yellow-light',
  pink: 'bg-cuncuna-pink-light',
  blue: 'bg-cuncuna-blue-light',
};

function AboutBlock({ block, index }) {
  return (
    <motion.article
      className={cn('relative', LAYOUT[index])}
      initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.8, ease }}
    >
      <div className={cn('lift relative p-7 sm:p-9', index % 2 ? 'card-organic-2' : 'card-organic', BG[block.color])}>
        <div className="relative -mt-14 mb-4 h-20 w-20 sm:-mt-16">
          <Blob shape={index + 2} color={block.color} className="absolute inset-0 h-full w-full" opacity={1} />
          <div className="absolute inset-0 flex items-center justify-center">
            <IllustratedIcon name={block.icon} className="h-12 w-12" />
          </div>
        </div>
        <h3 className="text-balance text-xl font-semibold leading-snug sm:text-2xl">{block.title}</h3>
        <div className="mt-3 space-y-3 leading-relaxed text-cuncuna-gray-dark/80">
          {block.text.split('\n\n').map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      </div>
    </motion.article>
  );
}

export default function About() {
  // Button that opened the book (focus goes back to it on close)
  const [book, setBook] = useState(null);
  return (
    <section id="que-es" className="relative py-24 sm:py-32" aria-labelledby="about-title">
      <Blob shape={6} color="pink" className="absolute -right-24 top-20 h-80 w-80" opacity={0.35} />
      <Blob shape={2} color="blue" className="absolute -left-28 bottom-40 h-96 w-96" opacity={0.35} />

      <div className="container-cuncuna relative z-[2]">
        <p className="eyebrow mb-6">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-cuncuna-yellow-deep" aria-hidden="true" />
          ¿Qué es Cuncuna?
        </p>
        <motion.h2
          id="about-title"
          className="max-w-4xl text-[clamp(1.5rem,3vw,2.5rem)] font-semibold leading-[1.25] tracking-tight"
          initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease }}
        >
          Cuncuna es un espacio de estimulación musical y juego consciente para la primera infancia, donde la música, el
          movimiento y la imaginación se convierten en herramientas para descubrir, aprender y{' '}
          <Highlight>conectar</Highlight>.
        </motion.h2>

        <div className="mt-24 grid items-start gap-16 sm:mt-28 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-16">
          {ABOUT_BLOCKS.map((block, i) => (
            <AboutBlock key={block.id} block={block} index={i} />
          ))}
        </div>

        <motion.div
          className="mt-20 flex flex-col items-center gap-4 text-center"
          initial={STATIC_MOTION ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease }}
        >
          <p className="text-lg font-medium">¿Te imaginás a tu peque descubriendo la música con vos?</p>
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <WhatsAppButton messageKey="about" size="lg">
              Reservá una clase para tu peque
            </WhatsAppButton>
            <Button variant="outline" size="lg" icon={<span aria-hidden="true">📖</span>} onClick={(e) => setBook(e.currentTarget)}>
              Conocé más sobre Cuncuna
            </Button>
          </div>
        </motion.div>
      </div>
      {book && (
        <MaterialViewer
          material={{ id: CONOCE_BOOK.id, title: 'Conocé más sobre Cuncuna', book: CONOCE_BOOK }}
          returnFocusTo={book}
          onClose={() => setBook(null)}
        />
      )}
    </section>
  );
}
