import { motion } from 'framer-motion';
import SectionTitle from '../ui/SectionTitle';
import Highlight from '../ui/Highlight';
import Blob from '../ui/Blob';
import Button from '../ui/Button';
import AudioPlayer from '../ui/AudioPlayer';
import YouTubeCard from '../ui/YouTubeCard';
import { InstagramIcon } from '../ui/Icons';
import { useMedia } from '../../hooks/useMedia';
import { SITE } from '../../data/site';
import { cn } from '../../lib/utils';
import { STATIC_MOTION } from '../../lib/motion';

const ease = [0.45, 0, 0.55, 1];

const PILLARS = [
  { title: 'Cuentos musicalizados', text: 'Historias con canciones propias, pensadas para cada etapa.', color: 'bg-cuncuna-yellow' },
  { title: 'Proceso de creación', text: 'Cada canción nace del trabajo conjunto de todo el equipo.', color: 'bg-cuncuna-pink' },
  { title: 'Composiciones del equipo', text: 'Compuestas por Aldana Ayusa Abad.', color: 'bg-cuncuna-blue' },
];

export default function Process() {
  // Songs and musicalized stories uploaded in the admin (“Proceso creativo”).
  const { items: compositions } = useMedia('compositions');
  const audios = compositions.filter((c) => c.resourceType === 'audio');
  const videos = compositions.filter((c) => c.resourceType === 'youtube');

  return (
    <section id="proceso" className="relative overflow-hidden py-24 sm:py-32" aria-labelledby="process-title">
      <Blob shape={4} color="yellow" className="absolute -left-24 top-32 h-96 w-96" opacity={0.4} />
      <div className="container-cuncuna relative z-[2]">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <SectionTitle
            eyebrow="Proceso creativo"
            dot="yellow"
            title={
              <span id="process-title">
                Canciones que nacen <Highlight>entre todas</Highlight>
              </span>
            }
            subtitle="En Cuncuna creamos nuestras propias canciones y musicalizamos cuentos pensados para cada etapa. Las composiciones nacen del trabajo conjunto de nuestro equipo y acompañan cada encuentro."
          />
          <ul className="flex flex-col gap-3">
            {PILLARS.map((p, i) => (
              <motion.li
                key={p.title}
                className={cn('flex items-start gap-4 rounded-[1.75rem] p-5', p.color, i === 1 && 'lg:ml-10', i === 2 && 'lg:ml-4')}
                whileHover={{ scale: 1.03, x: 6, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
                initial={STATIC_MOTION ? false : { opacity: 0, x: 0 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease, delay: i * 0.15 }}
              >
                <span className="text-2xl" aria-hidden="true">
                  {['📖', '✏️', '🎼'][i]}
                </span>
                <span>
                  <span className="block font-semibold">{p.title}</span>
                  <span className="block text-sm text-cuncuna-gray-dark/80">{p.text}</span>
                </span>
              </motion.li>
            ))}
          </ul>
        </div>

        {compositions.length > 0 && (
          <div className="mt-16">
            <SectionTitle
              as="h3"
              eyebrow="Para escuchar en casa"
              dot="blue"
              title={
                <>
                  Canciones y cuentos <Highlight>musicalizados</Highlight>
                </>
              }
              className="mb-10"
            />
            {audios.length > 0 && <AudioPlayer tracks={audios} />}
            {videos.length > 0 && (
              <div className={cn('grid gap-8', videos.length === 1 ? 'mx-auto max-w-3xl' : 'md:grid-cols-2', audios.length > 0 && 'mt-12')}>
                {videos.map((v, i) => (
                  <YouTubeCard key={v._id} item={v} index={i} />
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-14 flex justify-center">
          <Button href={SITE.instagramUrl} external variant="outline" size="lg" icon={<InstagramIcon />}>
            Ver más en Instagram
          </Button>
        </div>
      </div>

    </section>
  );
}
