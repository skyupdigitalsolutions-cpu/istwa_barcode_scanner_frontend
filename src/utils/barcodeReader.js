import { BARCODE_PATTERN, withDashes } from '#shared';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import engineUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

// Loaded only for scanning. The engine file comes from this website, not from outside.
const loadEngine = () => prepareZXingModule({ overrides: { locateFile: () => engineUrl }, fireImmediately: true });

const QUICK = { formats: ['Code128', 'QRCode'], maxNumberOfSymbols: 4, tryHarder: false, tryRotate: false, tryInvert: false, tryDownscale: false };
// Slower: also finds small, sideways and unclear codes.
const THOROUGH = { formats: ['Code128', 'QRCode'], maxNumberOfSymbols: 4, tryInvert: false };
const THOROUGH_EVERY = 5;
const QUICK_WIDTH = 1080;
const NATIVE_ALONE = 10;

// Sarees often carry the supplier's barcode too. Only ISTWA codes count; others are reported as "other".
const isOurs = (text) => BARCODE_PATTERN.test(withDashes(text.trim().toUpperCase()));

// Android phones have a very fast reader built in. iPhones do not have it.
async function createNativeReader() {
  try {
    const formats = await window.BarcodeDetector.getSupportedFormats();
    return formats.includes('code_128') ? new window.BarcodeDetector({ formats: ['code_128', 'qr_code'].filter((name) => formats.includes(name)) }) : null;
  } catch {
    return null;
  }
}

// Gets the reader ready before the camera opens, so the first scan does not wait for a download.
let native;
export async function prepareReader() {
  native ??= createNativeReader();
  if (!await native) await loadEngine();
}

// The part of the camera picture that is visible on the screen (object-cover).
function visibleArea({ videoWidth, videoHeight, clientWidth, clientHeight }) {
  const shape = clientWidth && clientHeight ? clientWidth / clientHeight : videoWidth / videoHeight;
  const width = Math.round(Math.min(videoWidth, videoHeight * shape));
  const height = Math.round(Math.min(videoHeight, videoWidth / shape));
  return { x: Math.round((videoWidth - width) / 2), y: Math.round((videoHeight - height) / 2), width, height };
}

// Where the sticker is held: a band across the middle. Less picture to check means more checks in a second.
const middleBand = ({ x, y, width, height }) => ({ x, y: Math.round(y + height / 4), width, height: Math.round(height / 2) });

function nearestToMiddle(codes, { width, height }) {
  const distance = ({ boundingBox: box }) => Math.hypot(box.x + box.width / 2 - width / 2, box.y + box.height / 2 - height / 2);
  return codes.reduce((best, code) => (!best || distance(code) < distance(best) ? code : best), null)?.rawValue;
}

export async function createFrameReader(video) {
  await prepareReader();
  let detector = await native;
  let turn = 0;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  return async function readFrame() {
    if (video.readyState < video.HAVE_CURRENT_DATA || !video.videoWidth) return null;
    turn += 1;
    const isThorough = turn % THOROUGH_EVERY === 0;
    const whole = visibleArea(video);
    const area = detector || isThorough ? whole : middleBand(whole);
    const scale = detector || isThorough ? 1 : Math.min(1, QUICK_WIDTH / area.width);
    canvas.width = Math.round(area.width * scale);
    canvas.height = Math.round(area.height * scale);
    context.drawImage(video, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);

    if (detector) {
      const codes = await detector.detect(canvas).catch(() => { detector = null; return []; });
      if (codes.length > 0) {
        turn = 0;
        const code = nearestToMiddle(codes.filter(({ rawValue }) => isOurs(rawValue)), canvas);
        return code ? { code } : { other: true };
      }
      // The other reader helps only when the built-in one finds nothing for a while.
      if (detector && (turn < NATIVE_ALONE || !isThorough)) return null;
      if (!detector) await loadEngine();
    }
    const found = (await readBarcodes(context.getImageData(0, 0, canvas.width, canvas.height), isThorough ? THOROUGH : QUICK)).filter(({ isValid }) => isValid);
    if (found.length === 0) return null;
    const code = found.find(({ text }) => isOurs(text))?.text;
    return code ? { code } : { other: true };
  };
}
