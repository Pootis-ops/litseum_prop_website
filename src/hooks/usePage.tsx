import { createContext, useContext } from 'react';
import type { PageId } from '@/components/nav';

export type { PageId };

type PageContextValue = {
  page: PageId;
  setPage: (p: PageId) => void;
};

export const PageContext = createContext<PageContextValue>({
  page: 'home',
  setPage: () => {},
});

export function usePage() {
  return useContext(PageContext);
}
