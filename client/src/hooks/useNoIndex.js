import { useEffect } from 'react';

/**
 * While the admin is mounted: tells search engines not to index it (changes the page's single
 * <meta name="robots">, so there are never two contradicting ones) and sets the tab title.
 */
export function useNoIndex(title = 'Panel · Cuncuna') {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    if (created) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    const prevContent = meta.content;
    meta.content = 'noindex, nofollow';
    const prevTitle = document.title;
    document.title = title;
    return () => {
      if (created) meta.remove();
      else meta.content = prevContent;
      document.title = prevTitle;
    };
  }, [title]);
}
