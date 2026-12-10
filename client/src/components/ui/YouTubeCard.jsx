import { useState } from 'react';
import { motion } from 'framer-motion';
import { PlayIcon } from './Icons';
import { transformUrl } from '../../lib/cloudinary';
import { youTubeEmbed, youTubeId, youTubeThumb } from '../../lib/youtube';
import { getMember, useTeam } from '../../store/teamStore';
import { cn } from '../../lib/utils';
import { STATIC_MOTION } from '../../lib/motion';

const KIND = { song: '🎵 Canción', story: '📖 Cuento musicalizado' };

/**
 * A song / story published on YouTube. Shows the cover (or YouTube thumbnail) and only
 * loads the real player when tapped, so the page stays light.
 */
export default function YouTubeCard({ item, index = 0 }) {
  const [playing, setPlaying] = useState(false);
  useTeam();
  const id = youTubeId(item.url);
  if (!id) return null;
  const cover = item.coverUrl ? transformUrl(item.coverUrl, { width: 960, height: 540 }) : youTubeThumb(id, 'hqdefault');
  const authors = (item.composers || []).map((s) => getMember(s)?.name).filter(Boolean).join(' y ');

  return (
    <motion.article
      className={cn('flex flex-col overflow-hidden bg-white shadow-soft', index % 2 ? 'card-organic-2' : 'card-organic')}
      initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      whileHover={{ y: -8, scale: 1.01, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
      transition={{ duration: 0.8, ease: 'easeOut', delay: (index % 2) * 0.1 }}
    >
      <div className="relative aspect-video bg-black">
        {playing ? (
          <iframe
            src={youTubeEmbed(id, { autoplay: true })}
            title={item.title || 'Video de Cuncuna'}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Ver video: ${item.title || 'Cuncuna'}`}
          >
            <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/15">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark shadow-bubble transition-transform group-hover:scale-110">
                <PlayIcon className="ml-1 h-7 w-7" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow mb-2">{KIND[item.kind || 'song']}</p>
        <h4 className="text-xl font-bold leading-snug">{item.title}</h4>
        {(authors || item.credits) && (
          <p className="mt-1 text-sm font-medium text-cuncuna-pink-dark">
            {authors ? `Por ${authors}` : ''}
            {authors && item.credits ? ' · ' : ''}
            {item.credits}
          </p>
        )}
        {item.description && <p className="mt-3 leading-relaxed text-cuncuna-gray-dark/80">{item.description}</p>}
      </div>
    </motion.article>
  );
}
