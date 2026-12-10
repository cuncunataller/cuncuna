import { useState } from 'react';
import { useLogo } from '../../hooks/useMedia';
import { cn } from '../../lib/utils';

const FALLBACK = '/images/logo-fallback.png';

/** Logo from the API (Cloudinary). Falls back to the local mark + wordmark. */
export default function Logo({ className, imgClassName, showWordmark = 'auto', height = 56 }) {
  const logo = useLogo();
  const [failed, setFailed] = useState(false);
  const usingFallback = !logo || failed;
  // e_trim crops the empty margin around the logo so it shows at its real size.
  const src = usingFallback
    ? FALLBACK
    : logo.format === 'svg'
      ? logo.url
      : logo.url.replace('/upload/', `/upload/e_trim/f_auto,q_auto,h_${height * 2},c_limit/`);

  const wordmark = showWordmark === 'auto' ? usingFallback : showWordmark;

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <img
        src={src}
        alt="Cuncuna – Play & Music"
        height={height}
        style={{ height }}
        className={cn('w-auto object-contain transition-[height] duration-500', imgClassName)}
        onError={() => setFailed(true)}
        decoding="async"
      />
      {wordmark && (
        <span className="leading-none" aria-hidden="true">
          <span className="block text-xl font-bold tracking-tight text-cuncuna-gray-dark">cuncuna</span>
          <span className="block text-[0.6rem] font-medium uppercase tracking-[0.25em] text-cuncuna-gray-soft">
            play &amp; music
          </span>
        </span>
      )}
    </span>
  );
}
