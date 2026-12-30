import { NavLink } from 'react-router';
import { cn } from '../../utils/cn.js';
import { phoneItems } from './navItems.js';

export function BottomNav() {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-safe md:hidden print:hidden">
      <ul className="grid h-16 grid-cols-5">
        {phoneItems.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink to={to} className={({ isActive }) => cn('flex h-full flex-col items-center justify-center gap-1 text-xs',
              isActive ? 'font-semibold text-brand-600' : 'text-muted')}>
              <Icon aria-hidden className="size-5" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
