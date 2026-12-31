const DAY = 24 * 60 * 60 * 1000;
const MAX_DAYS = 45;
const KEYS = ['sales', 'bills', 'pieces', 'collected'];
const format = (options) => new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...options });
const words = {
  day: { label: format({ day: 'numeric', month: 'short' }), title: format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) },
  month: { label: format({ month: 'short' }), title: format({ month: 'long', year: 'numeric' }) },
};

// 1, 2 or 5 with zeros, so the numbers beside the chart are easy to read.
function roundUp(value) {
  if (value === 0) return 0;
  const size = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((step) => step * size).find((step) => step >= value);
}

// ₹2,500 is ₹2.5K and ₹1,50,000 is ₹1.5L.
export function shortMoney(paise) {
  const rupees = paise / 100;
  if (rupees >= 100000) return `₹${Number((rupees / 100000).toFixed(1))}L`;
  if (rupees >= 1000) return `₹${Number((rupees / 1000).toFixed(1))}K`;
  return `₹${Number(rupees.toFixed(1))}`;
}

// One bar for every day, also for days without sales. A long time is shown by month.
export function toChart(days, { from, to }) {
  const count = (Date.parse(to) - Date.parse(from)) / DAY + 1;
  const isMonthly = count > MAX_DAYS;
  const { label, title } = isMonthly ? words.month : words.day;
  const bars = new Map();
  for (let index = 0; index < count; index += 1) {
    const date = new Date(Date.parse(from) + index * DAY).toISOString().slice(0, isMonthly ? 7 : 10);
    if (!bars.has(date)) bars.set(date, { key: date, label: label.format(new Date(date)), title: title.format(new Date(date)), sales: 0, bills: 0, pieces: 0, collected: 0 });
  }
  for (const day of days) {
    const bar = bars.get(isMonthly ? day.date.slice(0, 7) : day.date);
    KEYS.forEach((key) => { bar[key] += day[key]; });
  }
  const list = [...bars.values()];
  return { bars: list, isMonthly, top: roundUp(Math.max(...list.map((bar) => bar.sales))) };
}
