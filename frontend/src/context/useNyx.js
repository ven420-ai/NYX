import { createContext, useContext } from 'react';

export const NyxContext = createContext(null);

export function useNyx() {
  const ctx = useContext(NyxContext);
  if (!ctx) {
    throw new Error('useNyx must be used inside NyxProvider');
  }
  return ctx;
}
