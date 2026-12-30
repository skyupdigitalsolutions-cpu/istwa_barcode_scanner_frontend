const format = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });

// "2026-12-30", also when the computer uses another time zone.
export const indianDate = (value) => format.format(new Date(value));
export const indianToday = () => indianDate(Date.now());
