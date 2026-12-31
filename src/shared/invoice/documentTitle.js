export const isWithGst = (invoice) => invoice.with_gst !== false;

// A sale is an invoice only after it is fully paid.
export function documentTitle(invoice) {
  if (!invoice.invoice_no) return 'Sale: payment pending';
  return isWithGst(invoice) ? 'Tax Invoice' : 'Invoice';
}
