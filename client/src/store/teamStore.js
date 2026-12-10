import { useEffect } from 'react';
import { create } from 'zustand';
import { TEAM } from '../data/team';
import { teamService } from '../services/media.service';

/**
 * Team members, managed from the admin (API). Starts with the local list so the
 * page never shows an empty team, and is replaced by the API data when it arrives.
 */
const CACHE = 'cuncuna-cache:team';
const cachedTeam = () => {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE));
    return Array.isArray(list) && list.length ? list : TEAM;
  } catch {
    return TEAM;
  }
};

export const useTeamStore = create((set, get) => ({
  members: cachedTeam(),
  loaded: null, // null | 'public' | 'admin'
  fetch: async (admin = false) => {
    const scope = admin ? 'admin' : 'public';
    if (get().loaded === scope || (get().loaded === 'admin' && !admin)) return;
    try {
      const members = admin ? await teamService.listAll() : await teamService.listPublic();
      set({ members, loaded: scope });
      if (!admin) {
        try {
          localStorage.setItem(CACHE, JSON.stringify(members));
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* keep the local list */
    }
  },
  setMembers: (members) => set({ members }),
  reload: async () => {
    set({ loaded: null });
    await get().fetch(true);
  },
}));

/** Non-reactive lookup (call useTeam() in the component so it re-renders when data arrives). */
export const getMember = (slug) => useTeamStore.getState().members.find((m) => m.slug === slug);

export function useTeam({ admin = false } = {}) {
  const members = useTeamStore((s) => s.members);
  const fetch = useTeamStore((s) => s.fetch);
  useEffect(() => {
    fetch(admin);
  }, [fetch, admin]);
  return members;
}
