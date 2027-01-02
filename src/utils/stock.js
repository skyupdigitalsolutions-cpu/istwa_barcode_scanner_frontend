export const isCounted = (saree) => Number.isInteger(saree.stock);
export const isTooMany = (item) => isCounted(item) && item.qty > item.stock;

// A corrected bill gives its old pieces back, so they can be sold again. "null" marks a saree that was not counted on the old bill.
export function stockFor(returned, saree) {
  const back = returned?.[saree.barcode];
  return isCounted(saree) && back !== null ? saree.stock + (back ?? 0) : undefined;
}

// How many more pieces of a saree this bill can take.
export function leftFor(draft, saree) {
  const stock = stockFor(draft.returned, saree);
  const inBill = draft.items.find((item) => item.barcode === saree.barcode)?.qty ?? 0;
  return stock === undefined ? Infinity : Math.max(0, stock - inBill);
}

export function tooManyMessage(draft, saree) {
  const stock = stockFor(draft.returned, saree);
  if (stock === 0) return `${saree.name} is out of stock. If you have more pieces, add them in Sarees first.`;
  const left = leftFor(draft, saree);
  return left === 0 ? `All ${stock} in stock of ${saree.name} are already in this bill.` : `Only ${left} more of ${saree.name} in stock.`;
}
