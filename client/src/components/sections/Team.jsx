import { motion } from 'framer-motion';
import SectionTitle from '../ui/SectionTitle';
import BlobImage from '../ui/BlobImage';
import Blob from '../ui/Blob';
import Highlight from '../ui/Highlight';
import TeamGroup from './TeamGroup';
import WhatsAppButton from '../ui/WhatsAppButton';
import WaveDivider from '../ui/WaveDivider';
import { getInitials } from '../../data/team';
import { useTeam } from '../../store/teamStore';
import { useMedia } from '../../hooks/useMedia';
import { cn } from '../../lib/utils';
import { STATIC_MOTION } from '../../lib/motion';

const ease = [0.45, 0, 0.55, 1];
const BACK = { yellow: 'pink', pink: 'blue', blue: 'yellow' };

function MemberPhoto({ member, photo, shape, sizes }) {
  if (photo) {
    return (
      <BlobImage
        src={photo.url}
        alt={photo.alt || `Foto de ${member.name}`}
        shape={shape}
        backColor={BACK[member.color]}
        sizes={sizes}
      />
    );
  }
  // No photo yet: initials over a colored blob.
  return (
    <div className="group relative aspect-square">
      <Blob shape={shape + 1} color={BACK[member.color]} className="absolute -right-[6%] -top-[5%] h-full w-full" opacity={0.75} />
      <Blob shape={shape} color={member.color} className="absolute inset-0 h-full w-full" opacity={1} />
      <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold tracking-tight text-cuncuna-gray-dark/80 sm:text-5xl" aria-hidden="true">
        {getInitials(member.name)}
      </span>
    </div>
  );
}

/** “Seño” and “Compositora” badges. */
function MemberBadges({ member }) {
  if (!member.seno && !member.composer && !member.guest && !member.former) return null;
  const pill = 'inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wide';
  return (
    <span className="mt-2 flex flex-wrap justify-center gap-1.5">
      {member.seno && (
        <span className={cn(pill, 'bg-cuncuna-yellow')}>
          🎵 {member.former ? 'Ex seño' : 'Seño'}
          {member.shortName ? ` ${member.shortName}` : ''}
        </span>
      )}
      {member.composer && <span className={cn(pill, 'bg-cuncuna-blue')}>🎼 Compositora</span>}
      {member.guest && <span className={cn(pill, 'bg-cuncuna-blue-light')}>🎻 Músico invitado</span>}
      {member.former && !member.seno && <span className={cn(pill, 'bg-white/80')}>Ex integrante</span>}
    </span>
  );
}

export default function Team() {
  const { items } = useMedia('team');
  // After visiting the admin the store also holds hidden members: the website shows only visible
  // ones, and never the same person twice.
  const team = useTeam().filter((m, i, all) => m.visible !== false && all.findIndex((x) => x.slug === m.slug) === i);
  const FOUNDERS = team.filter((m) => m.founder && !m.former && !m.guest);
  // Ex members stay in the team (at the end), with an “Ex seño” / “Ex integrante” label.
  const TEAM_MEMBERS = [...team.filter((m) => !m.founder && !m.former), ...team.filter((m) => !m.founder && m.former)];
  const photoOf = (slug) => items.find((m) => m.teamMember === slug);

  return (
    <section id="equipo" className="relative" aria-labelledby="team-title">
      <WaveDivider color="pink-light" variant={2} position="top" />
      <div className="relative overflow-hidden bg-cuncuna-pink-light py-20 sm:py-28">
        <Blob shape={2} color="yellow" className="absolute -right-24 -top-10 h-80 w-80" opacity={0.6} />

        <div className="container-cuncuna relative z-[2]">
          <SectionTitle
            eyebrow="Nuestro equipo"
            title={
              <span id="team-title">
                Quienes <Highlight>acompañan</Highlight> cada encuentro
              </span>
            }
            subtitle="Un equipo interdisciplinario que trabaja con una mirada integral y respetuosa de la infancia."
          />

          {/* The team as a group, before the individual cards */}
          <TeamGroup targetId="equipo-integrantes" />

          {/* Founders: bigger, first */}
          <div id="equipo-integrantes" className="mt-24 grid scroll-mt-28 gap-14 md:grid-cols-2 md:gap-10">
            {FOUNDERS.map((m, i) => (
              <motion.article
                key={m._id || m.slug}
                className={cn('flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left md:flex-col md:items-start', i === 1 && 'md:mt-24')}
                initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.8, ease, delay: i * 0.15 }}
              >
                <div className="w-64 shrink-0 sm:w-56 md:w-80">
                  <MemberPhoto member={m} photo={photoOf(m.slug)} shape={i * 3} sizes="(min-width: 768px) 320px, 256px" />
                </div>
                <div className="mt-6 sm:ml-8 sm:mt-0 md:ml-0 md:mt-8">
                  <p className="eyebrow mb-1">{i === 0 ? 'Creadora' : 'Cocreadora'}</p>
                  <h3 className="text-2xl font-bold sm:text-3xl">{m.name}</h3>
                  <MemberBadges member={m} />
                  <p className="mt-2 max-w-sm leading-relaxed text-cuncuna-gray-dark/80">{m.role}</p>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Team */}
          <ul className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {TEAM_MEMBERS.map((m, i) => (
              <motion.li
                key={m._id || m.slug}
                className={cn(
                  'flex flex-col items-center bg-white/70 p-6 text-center shadow-soft backdrop-blur sm:p-7',
                  i % 2 ? 'card-organic-2' : 'card-organic'
                )}
                initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-5% 0px' }}
                transition={{ duration: 0.8, ease, delay: (i % 3) * 0.12 }}
                whileHover={{ y: -8, scale: 1.015, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
              >
                <div className="w-36 sm:w-40">
                  <MemberPhoto member={m} photo={photoOf(m.slug)} shape={i + 1} sizes="160px" />
                </div>
                <h3 className="mt-5 text-lg font-semibold leading-tight">{m.name}</h3>
                <MemberBadges member={m} />
                {m.role && <p className="mt-2 text-sm font-medium text-cuncuna-pink-dark">{m.role}</p>}
                {m.bio && (
                  <p className="mt-4 w-full whitespace-pre-line border-t border-cuncuna-gray/25 pt-4 text-left text-sm leading-relaxed text-cuncuna-gray-dark/80">
                    {m.bio}
                  </p>
                )}
              </motion.li>
            ))}
          </ul>

          <div className="mt-16 flex justify-center">
            <WhatsAppButton messageKey="team" size="lg">
              Conocenos en una clase
            </WhatsAppButton>
          </div>
        </div>
      </div>
      <WaveDivider color="pink-light" variant={0} position="bottom" />
    </section>
  );
}
