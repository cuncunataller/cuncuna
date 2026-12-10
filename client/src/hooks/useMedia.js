import { useEffect } from 'react';
import { useMediaStore } from '../store/mediaStore';

const EMPTY = { status: 'idle', items: [] };

/** Returns { items, status } for a media category and fetches it once. */
export function useMedia(category) {
  const entry = useMediaStore((s) => s.byCategory[category]) || EMPTY;
  const fetchCategory = useMediaStore((s) => s.fetchCategory);

  useEffect(() => {
    fetchCategory(category);
  }, [category, fetchCategory]);

  return entry;
}

/** Current logo URL (or null → local fallback). */
export function useLogo() {
  const { items } = useMedia('logo');
  return items[0] || null;
}

export function useResources() {
  const resources = useMediaStore((s) => s.resources);
  const fetchResources = useMediaStore((s) => s.fetchResources);
  useEffect(() => {
    fetchResources();
  }, [fetchResources]);
  return resources;
}
