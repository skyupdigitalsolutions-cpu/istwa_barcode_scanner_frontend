import { ChartColumn, CircleUser, FileText, Menu, NotebookPen, PackagePlus, Printer, ReceiptIndianRupee, Settings, Tags } from 'lucide-react';

const sarees = { to: '/sarees', label: 'Sarees', icon: Tags };
const stickers = { to: '/labels', label: 'Stickers', icon: Printer };
const bill = { to: '/bill', label: 'New bill', icon: ReceiptIndianRupee };
const invoices = { to: '/invoices', label: 'Invoices', icon: FileText };
const purchases = { to: '/purchases', label: 'Purchases', icon: PackagePlus };
const reports = { to: '/reports', label: 'Reports', icon: ChartColumn, ownerOnly: true };
const notes = { to: '/notes', label: 'Notes', icon: NotebookPen };
const account = { to: '/account', label: 'Account', icon: CircleUser };
const settings = { to: '/settings', label: 'Settings', icon: Settings, ownerOnly: true };

export const sidebarItems = [sarees, stickers, bill, invoices, purchases, reports, notes, account, settings];
// A phone has room for five. The others are on the last one.
export const phoneItems = [sarees, stickers, bill, invoices, { ...account, label: 'More', icon: Menu }];
export const moreItems = [purchases, reports, notes, settings];

export const allowedItems = (items, isOwner) => items.filter((item) => isOwner || !item.ownerOnly);
