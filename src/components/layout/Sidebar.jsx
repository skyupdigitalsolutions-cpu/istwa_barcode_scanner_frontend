import { NavLink } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { cn } from '../../utils/cn.js';
import { Logo } from '../ui/Logo.jsx';
import { allowedItems, sidebarItems } from './navItems.js';

export function Sidebar() {
  const { isOwner } = useAuth();
  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r-4 border-double border-zari bg-brand-900 md:flex md:w-20 lg:w-60 print:hidden">
      <div className="m-2 rounded-lg bg-white p-2 lg:m-3 lg:p-3"><Logo className="mx-auto h-14 lg:h-28" /></div>
      <nav aria-label="Main" className="min-h-0 overflow-y-auto pb-3">
        <ul className="flex flex-col gap-1 px-2 lg:px-3">
          {allowedItems(sidebarItems, isOwner).map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={({ isActive }) => cn(
                'flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs text-brand-100',
                'hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-zari',
                'lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-base',
                isActive && 'bg-brand-700 font-medium text-white')}>
                <Icon aria-hidden className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
