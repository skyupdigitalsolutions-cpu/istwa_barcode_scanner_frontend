import { useState } from 'react';

// Remembers ticked rows, also when the page or the search changes.
export function useSelection(initial = []) {
  const [items, setItems] = useState(() => new Map(initial.map((row) => [row._id, row])));

  const change = (rows, ticked) => setItems((now) => {
    const next = new Map(now);
    rows.forEach((row) => (ticked ? next.set(row._id, row) : next.delete(row._id)));
    return next;
  });

  return {
    rows: [...items.values()],
    has: (row) => items.has(row._id),
    change,
    clear: () => setItems(new Map()),
  };
}
