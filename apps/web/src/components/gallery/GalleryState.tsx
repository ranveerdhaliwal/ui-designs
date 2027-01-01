import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Category, Intent, DemoId } from '@/data/demos';
import { isSavedList } from '@/data/demos';
import { useStoredState } from '@/hooks/useStoredState';

export const initialFilters = {
  query: '',
  category: 'All' as Category,
  intent: 'All experiences' as Intent,
  savedOnly: false,
};

function useCollection() {
  const [filters, setFilters] = useState(initialFilters);
  const [list, setList] = useState(false);
  const [saved, setSaved, persisted, recovery] = useStoredState<DemoId[]>(
    'browser-designs:saved:v1',
    [],
    isSavedList,
  );
  function toggleSaved(id: DemoId) {
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }
  return { filters, setFilters, list, setList, saved, toggleSaved, persisted, recovery };
}

// Keep the browsing position and filters useful on return without storing search terms.
const GalleryContext = createContext<ReturnType<typeof useCollection> | null>(null);
export function GalleryProvider({ children }: { children: ReactNode }) {
  return <GalleryContext.Provider value={useCollection()}>{children}</GalleryContext.Provider>;
}
export function useGallery() {
  const gallery = useContext(GalleryContext);
  if (!gallery) throw new Error('GalleryProvider is missing');
  return gallery;
}
