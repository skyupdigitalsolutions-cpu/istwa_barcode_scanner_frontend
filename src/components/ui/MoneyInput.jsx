import { HundredthsInput } from './HundredthsInput.jsx';

export function MoneyInput(props) {
  return (
    <div className="relative">
      <span aria-hidden className="absolute inset-y-0 left-3 grid place-items-center text-muted">₹</span>
      <HundredthsInput {...props} className="pl-8" />
    </div>
  );
}
