const day = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
const time = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });

export const formatDate = (value) => day.format(new Date(value));
export const formatDateTime = (value) => `${formatDate(value)}, ${time.format(new Date(value))}`;

const numbers = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric' });
// 31-12-2026
export const formatShortDate = (value) => numbers.format(new Date(value)).replaceAll('/', '-');
