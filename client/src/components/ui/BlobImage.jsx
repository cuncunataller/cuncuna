import { useId, useState } from 'react';
import { getBlob } from '../../lib/blob';
import { getSrcSet, transformUrl } from '../../lib/cloudinary';
import { cn } from '../../lib/utils';
import Blob from './Blob';

/** Photo masked inside an organic blob (never a plain rectangle). Static, calm. */
export default function BlobImage({
  src,
  alt = '',
  shape = 0,
  sizes = '(min-width: 1024px) 40vw, 90vw',
  backColor = 'pink',
  backOffset = true,
  aspect = 1,
  className,
  imgClassName,
  priority = false,
  children,
}) {
  const rawId = useId();
  const clipId = `blob-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn('relative', className)} style={{ aspectRatio: aspect }}>
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={getBlob(shape, 1)} />
          </clipPath>
        </defs>
      </svg>

      {backOffset && (
        <Blob shape={shape + 1} color={backColor} opacity={0.75} className="absolute -right-[5%] -top-[4%] h-full w-full" />
      )}

      <div className="clip-blob relative h-full w-full overflow-hidden bg-cuncuna-cream-deep" style={{ '--clip': `url(#${clipId})` }}>
        {src ? (
          <img
            src={transformUrl(src, { width: 800, crop: 'limit' })}
            srcSet={getSrcSet(src)}
            sizes={sizes}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={cn('h-full w-full object-cover transition-[opacity,transform] duration-700 hover:scale-110', loaded ? 'opacity-100' : 'opacity-0', imgClassName)}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
