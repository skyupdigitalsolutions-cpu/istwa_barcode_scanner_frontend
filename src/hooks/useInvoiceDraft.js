import { useEffect, useReducer } from 'react';
import { createTabStorage } from '../utils/tabStorage.js';
import { createDraft, draftReducer } from './invoiceDraft.js';

const storage = createTabStorage('istwa-invoice-draft');

function load() {
  try {
    const saved = JSON.parse(storage.get());
    return saved?.request_id && Array.isArray(saved.items) ? { ...createDraft(), ...saved, last: null } : createDraft();
  } catch {
    return createDraft();
  }
}

export const hasSavedDraft = () => load().items.length > 0;
export const clearSavedDraft = () => storage.set(null);
export const saveDraft = (draft) => storage.set(JSON.stringify(draft));

// Keeps the unfinished invoice in this browser tab, even after a refresh.
export function useInvoiceDraft() {
  const [draft, dispatch] = useReducer(draftReducer, null, load);
  useEffect(() => {
    saveDraft(draft);
  }, [draft]);
  return [draft, dispatch];
}
