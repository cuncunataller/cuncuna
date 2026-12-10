import { useEffect } from 'react';

/** Adds <meta name="robots" content="noindex, nofollow"> while the admin is mounted. */
export function useNoIndex(title = 'Panel · Cuncuna') {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = title;
    return () => {
      meta.remove();
      document.title = prevTitle;
    };
  }, [title]);
}
