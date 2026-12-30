import { NavLink } from 'react-router';
import { cn } from '../../utils/cn.js';

export function Tabs({ label, items }) {
  return (
    <nav aria-label={label} className="mb-5 border-b border-line">
      <ul className="flex gap-1">
        {items.map(({ to, label: text }) => (
          <li key={to}>
            <NavLink to={to} end className={({ isActive }) => cn('-mb-px flex min-h-11 items-center border-b-2 px-4 focus-visible:outline-2 focus-visible:outline-brand-600',
              isActive ? 'border-brand-600 font-medium text-brand-600' : 'border-transparent text-muted hover:text-ink')}>{text}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
