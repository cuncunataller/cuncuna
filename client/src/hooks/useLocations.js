import { useEffect, useState } from 'react';
import { locationsService } from '../services/media.service';
import { LOCATIONS } from '../data/locations';

const CACHE = 'cuncuna-cache:locations';
const cached = () => {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE));
    return Array.isArray(list) && list.length ? list : null;
  } catch {
    return null;
  }
};

/**
 * Sedes from the admin. Shows the last list seen on this device right away (or null
 * while loading the first time) and falls back to the local list if the API fails.
 */
export function useLocations() {
  const [items, setItems] = useState(cached);
  useEffect(() => {
    let alive = true;
    locationsService
      .listPublic()
      .then((list) => {
        if (!alive) return;
        setItems(list);
        try {
          localStorage.setItem(CACHE, JSON.stringify(list));
        } catch {
          /* ignore */
        }
      })
      .catch(() => alive && setItems((cur) => cur || LOCATIONS));
    return () => {
      alive = false;
    };
  }, []);
  return items;
}
