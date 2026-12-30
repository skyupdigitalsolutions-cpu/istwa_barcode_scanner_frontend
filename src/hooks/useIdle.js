import { useEffect, useEffectEvent } from 'react';

const SIGNS = ['pointerdown', 'keydown', 'scroll'];

// Calls onIdle when nobody has used the page for some time.
export function useIdle(minutes, onIdle) {
  const idle = useEffectEvent(onIdle);
  useEffect(() => {
    let timer;
    const restart = () => {
      clearTimeout(timer);
      timer = setTimeout(() => idle(), minutes * 60 * 1000);
    };
    restart();
    SIGNS.forEach((sign) => window.addEventListener(sign, restart, { passive: true }));
    return () => {
      clearTimeout(timer);
      SIGNS.forEach((sign) => window.removeEventListener(sign, restart));
    };
  }, [minutes]);
}
