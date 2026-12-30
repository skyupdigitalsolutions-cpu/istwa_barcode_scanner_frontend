import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { IconButton } from './IconButton.jsx';
import { Input } from './Input.jsx';

export function PasswordInput(props) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={shown ? 'text' : 'password'} className="no-browser-eye pr-12" />
      <IconButton icon={shown ? EyeOff : Eye} label={shown ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0" onClick={() => setShown(!shown)} />
    </div>
  );
}
