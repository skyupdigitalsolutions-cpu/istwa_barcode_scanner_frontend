import { NavLink } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { cn } from '../../utils/cn.js';
import { navItems, ownerNavItem } from './navItems.js';

export function Sidebar() {
  const { isOwner } = useAuth();
  const items = isOwner ? [...navItems, ownerNavItem] : navItems;
  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r-4 border-double border-zari bg-brand-900 md:flex md:w-20 lg:w-60 print:hidden">
      <p className="px-2 py-6 text-center text-lg font-semibold text-white lg:px-6 lg:text-left lg:text-xl">
        ISTWA<span className="hidden text-zari lg:inline"> Saree</span>
      </p>
      <nav aria-label="Main">
        <ul className="flex flex-col gap-1 px-2 lg:px-3">
          {items.map(({ to, label, icon: Icon }) => (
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
