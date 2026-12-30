import { useState } from 'react';
import { fromHundredths, toHundredths } from '../../utils/numbers.js';
import { Input } from './Input.jsx';

// Shows 2500.50 to the user and gives 250050 to the form. Used for rupees and percentages.
export function HundredthsInput({ value, onChange, ...props }) {
  const [text, setText] = useState(fromHundredths(value));
  const [lastValue, setLastValue] = useState(value);

  if (!Object.is(value, lastValue)) {
    setLastValue(value);
    if (!Object.is(toHundredths(text), value)) setText(fromHundredths(value));
  }

  return (
    <Input inputMode="decimal" {...props} value={text}
      onChange={(event) => {
        setText(event.target.value);
        onChange(toHundredths(event.target.value));
      }} />
  );
}
