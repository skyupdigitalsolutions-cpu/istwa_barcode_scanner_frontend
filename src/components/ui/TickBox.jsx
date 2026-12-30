import { useEffect, useRef } from 'react';

// A tick box with a large touch area. 'partly' shows a dash when only some rows are ticked.
export function TickBox({ label, checked, partly = false, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.indeterminate = partly && !checked;
  }, [partly, checked]);
  return (
    <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
      <span className="sr-only">{label}</span>
      <input ref={ref} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-5 accent-brand-600" />
    </label>
  );
}
