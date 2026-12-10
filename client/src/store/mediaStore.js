import { create } from 'zustand';
import { mediaService, resourcesService } from '../services/media.service';

// Last data seen, kept on the phone: on the next visit sections render instantly
// with it while the fresh data arrives (the API can take a moment on mobile).
const LS = 'cuncuna-cache:';
const readLocal = (key) => {
  try {
    return JSON.parse(localStorage.getItem(LS + key)) || [];
  } catch {
    return [];
  }
};
const writeLocal = (key, items) => {
  try {
    localStorage.setItem(LS + key, JSON.stringify(items));
  } catch {
    /* private mode / full */
  }
};

// Public media cache for the landing. Failures never break the page:
// the category simply stays empty and sections render their placeholders.
export const useMediaStore = create((set, get) => ({
  byCategory: {}, // { hero: { status: 'idle'|'loading'|'ready'|'error', items: [] } }
  resources: { status: 'idle', items: [] },

  fetchCategory: async (category) => {
    const current = get().byCategory[category];
    if (current && current.status !== 'error' && current.status !== 'idle') return;

    set((s) => ({ byCategory: { ...s.byCategory, [category]: { status: 'loading', items: readLocal(category) } } }));
    try {
      const items = await mediaService.list(category);
      writeLocal(category, items);
      set((s) => ({ byCategory: { ...s.byCategory, [category]: { status: 'ready', items } } }));
    } catch {
      set((s) => ({ byCategory: { ...s.byCategory, [category]: { status: 'error', items: readLocal(category) } } }));
    }
  },

  fetchResources: async () => {
    if (get().resources.status === 'loading' || get().resources.status === 'ready') return;
    set({ resources: { status: 'loading', items: readLocal('resources') } });
    try {
      const items = await resourcesService.listPublic();
      writeLocal('resources', items);
      set({ resources: { status: 'ready', items } });
    } catch {
      set({ resources: { status: 'error', items: readLocal('resources') } });
    }
  },
}));
