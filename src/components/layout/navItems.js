import { FileText, ReceiptIndianRupee, Settings, Tags, Printer, CircleUser } from 'lucide-react';

export const navItems = [
  { to: '/sarees', label: 'Sarees', icon: Tags },
  { to: '/labels', label: 'Stickers', icon: Printer },
  { to: '/bill', label: 'New bill', icon: ReceiptIndianRupee },
  { to: '/invoices', label: 'Invoices', icon: FileText },
  { to: '/account', label: 'Account', icon: CircleUser },
];

export const ownerNavItem = { to: '/settings', label: 'Settings', icon: Settings };
