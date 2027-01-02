import { useEffect, useState } from 'react';

// Counts down from 'seconds', at first and after each restart. Gives the seconds that are left, and the restart function.
export function useSecondsLeft(seconds) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left === 0) return undefined;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return [left, () => setLeft(seconds)];
}
