// Every new bill has GST. Older ones without it still print as they were given to the customer.
export const isWithGst = (invoice) => invoice.with_gst !== false;

// A sale is an invoice only after it is fully paid.
export function documentTitle(invoice) {
  if (!invoice.invoice_no) return 'Sale: payment pending';
  return isWithGst(invoice) ? 'Tax Invoice' : 'Invoice';
}

// The two lines at the end of every bill, in place of a signature.
export const closingLines = (invoice) => [`Thank you for shopping with ${invoice.shop.name}!`,
  `This is a computer-generated ${invoice.invoice_no ? 'invoice' : 'bill'} and does not require a physical signature.`];
