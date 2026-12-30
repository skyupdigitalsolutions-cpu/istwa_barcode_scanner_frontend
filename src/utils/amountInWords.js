const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven',
  'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const PARTS = [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']];

function toWords(number) {
  if (number < 20) return ONES[number];
  if (number < 100) return `${TENS[Math.floor(number / 10)]} ${ONES[number % 10]}`.trim();
  const [size, name] = PARTS.find(([value]) => number >= value);
  return `${toWords(Math.floor(number / size))} ${name} ${toWords(number % size)}`.trim();
}

export const amountInWords = (paise) => `Rupees ${toWords(Math.round(paise / 100)) || 'Zero'} Only`;
