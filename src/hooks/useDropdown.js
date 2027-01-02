import { useEffect, useRef, useState } from 'react';

const ROW = 44;
const TALLEST = 320;
const GAP = 4;

// Puts the list under its button, or above it when there is more space. The list is in the browser's top layer,
// so a dialog or a scrolling box never cuts it off.
function place(list, button, rows) {
  const box = button.getBoundingClientRect();
  const wanted = Math.min(TALLEST, rows * ROW + 2 * GAP);
  const below = window.innerHeight - box.bottom - 2 * GAP;
  const isAbove = below < wanted && box.top > below;
  const height = Math.min(wanted, isAbove ? box.top - 2 * GAP : below);
  const isLeft = box.left < window.innerWidth / 2;
  Object.assign(list.style, {
    minWidth: `${box.width}px`, maxWidth: `${(isLeft ? window.innerWidth - box.left : box.right) - 2 * GAP}px`, maxHeight: `${height}px`,
    top: isAbove ? 'auto' : `${box.bottom + GAP}px`, bottom: isAbove ? `${window.innerHeight - box.top + GAP}px` : 'auto',
    // A list near the right edge grows to the left.
    left: isLeft ? `${Math.max(GAP, box.left)}px` : 'auto',
    right: isLeft ? 'auto' : `${Math.max(GAP, window.innerWidth - box.right)}px`,
  });
}

// Opening, closing and the keyboard of a dropdown, as people know it from the browser's own one.
export function useDropdown({ options, selected, onPick }) {
  const button = useRef(null);
  const list = useRef(null);
  const typed = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const count = options.length;

  useEffect(() => {
    if (!open) return undefined;
    // While the page scrolls, the list stays at its button. It closes when the button leaves the screen.
    const follow = (event) => {
      if (event.target === list.current) return;
      const { top, bottom } = button.current.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) list.current.hidePopover();
      else place(list.current, button.current, count);
    };
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, [open, count]);

  useEffect(() => {
    if (open) list.current.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const pick = (index) => {
    list.current.hidePopover();
    if (options[index] && index !== selected) onPick(options[index].value);
  };

  // Typing letters jumps to the next choice that starts with them, such as "ka" for Karnataka.
  function jump(letter) {
    const isNew = Date.now() - typed.current.at > 800;
    typed.current = { text: (isNew ? '' : typed.current.text) + letter.toLowerCase(), at: Date.now() };
    const found = options.findIndex(({ label }) => String(label).toLowerCase().startsWith(typed.current.text));
    if (found !== -1) setActive(found);
  }

  function onKeyDown(event) {
    const last = count - 1;
    const moves = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    const isLetter = event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (!open) {
      if (!isLetter && !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      list.current.showPopover();
      if (isLetter) jump(event.key);
    } else if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pick(active);
    } else if (event.key === 'Tab') list.current.hidePopover();
    else if (isLetter) jump(event.key);
  }

  function onBeforeToggle(event) {
    const isOpening = event.newState === 'open';
    if (isOpening) {
      place(list.current, button.current, count);
      setActive(Math.max(0, selected));
    }
    setOpen(isOpening);
  }

  // Only now the list is visible, so it can scroll to the chosen row.
  const onToggle = (event) => event.newState === 'open' && list.current.children[active]?.scrollIntoView({ block: 'nearest' });

  return { button, list, open, active, setActive, pick, onKeyDown, onBeforeToggle, onToggle };
}
