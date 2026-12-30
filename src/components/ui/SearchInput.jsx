import { Search } from 'lucide-react';
import { Input } from './Input.jsx';

export function SearchInput({ label, onChange, ...props }) {
  return (
    <div className="relative w-full">
      <Search aria-hidden className="absolute inset-y-0 left-3 my-auto size-5 text-muted" />
      <Input type="search" maxLength={100} placeholder={label} aria-label={label} {...props}
        onChange={(event) => onChange(event.target.value)} className="pl-10" />
    </div>
  );
}
