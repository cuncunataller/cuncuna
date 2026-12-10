import { useTeam } from '../../store/teamStore';
import { cn } from '../../lib/utils';

/** Multi-select of team members as toggle pills. Composers are listed first. */
export default function ComposerPicker({ value = [], onChange, idPrefix = 'composer' }) {
  const team = useTeam({ admin: true });
  const ordered = [...team].sort((a, b) => Number(!!b.composer) - Number(!!a.composer));
  const toggle = (slug) => onChange(value.includes(slug) ? value.filter((s) => s !== slug) : [...value, slug]);
  return (
    <div role="group" aria-label="Autora/s" className="flex flex-wrap gap-2">
      {ordered.map((m) => {
        const active = value.includes(m.slug);
        return (
          <button
            key={m.slug}
            id={`${idPrefix}-${m.slug}`}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(m.slug)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition',
              active ? 'border-cuncuna-pink-deep bg-cuncuna-pink' : 'border-cuncuna-gray/50 bg-white hover:border-cuncuna-gray-dark'
            )}
          >
            {active ? '✓ ' : ''}
            {m.name}
          </button>
        );
      })}
    </div>
  );
}
