const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export const formatRupees = (paise) => rupees.format(paise / 100);
