// The GST rate is not asked for when a saree is added. A bill uses the usual rate from Settings,
// unless another one was chosen on the bill, or the saree has its own rate from an earlier version.
export function gstRateFor(item, { gst_rates: rates, default_gst_bp: usual }) {
  if (Number.isInteger(item.gst_bp) && (item.fixed || rates.includes(item.gst_bp))) return item.gst_bp;
  return rates.includes(usual) ? usual : rates[0];
}
