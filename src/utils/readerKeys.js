import { withDashes } from '#shared';

const MAX_GAP = 150;
const QUICK = 50;
const SHOP_CODE = /IST[-/][A-Z]{3}[-/]\d{3,6}$/;
const OLD_CODE = /^\d{10}$/;

// A barcode reader is a keyboard that types very quickly. This collects its keys and tells them from normal typing.
export function createKeyBuffer() {
  let keys = [];
  const isQuick = (part) => (part.at(-1).time - part[0].time) / Math.max(1, part.length - 1) <= QUICK;
  return {
    // "field" is remembered with each key, so the text from before the scan can be put back.
    add(key, time, field) {
      if (keys.length > 0 && time - keys.at(-1).time > MAX_GAP) keys = [];
      keys.push({ key, time, field });
    },
    clear() {
      keys = [];
    },
    // "ended" means the reader sent Enter or Tab. Without it, only keys that no person can type so quickly count.
    // Ten quick digits are an old sticker; ten slower ones are a mobile number.
    read(ended) {
      if (keys.length < 6) return null;
      const text = keys.map(({ key }) => key).join('');
      const match = text.toUpperCase().match(SHOP_CODE);
      if (match) {
        const part = keys.slice(match.index);
        if (ended || isQuick(part)) return { code: withDashes(match[0]), field: part[0].field };
      }
      if (!isQuick(keys)) return null;
      return OLD_CODE.test(text) ? { code: text, field: keys[0].field } : { other: text };
    },
  };
}

// The reader types into the field where the cursor is. This gives a function that puts the old text back.
export function rememberField(element) {
  if (!element?.matches?.('input, textarea, select')) return () => {};
  const { value } = element;
  return () => {
    if (element.value === value) return;
    // React notices a change only when the browser's own setter is used.
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, value);
    element.dispatchEvent(new Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  };
}
