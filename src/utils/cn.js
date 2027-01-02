import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Our own font sizes must be listed, or they are mistaken for colours and removed.
const merge = extendTailwindMerge({ extend: { theme: { text: ['invoice-title', 'invoice-total', 'invoice-label', 'invoice-gstin', 'invoice-body', 'label', 'label-price', 'label-prices', 'label-small-prices', 'label-title', 'label-code', 'sheet-prices'] } } });

export const cn = (...classes) => merge(clsx(classes));
