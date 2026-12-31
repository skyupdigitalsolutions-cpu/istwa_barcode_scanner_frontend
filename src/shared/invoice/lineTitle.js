// How an item is written on the invoice: "Saree - Kanchipuram Pure Silk".
export const lineTitle = ({ name, is_saree: isSaree = true }) => (isSaree && !/\b(saree|sari)s?\b/i.test(name) ? `Saree - ${name}` : name);
