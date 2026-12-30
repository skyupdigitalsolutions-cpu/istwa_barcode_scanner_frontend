import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import engineUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

// Loaded only when the camera is opened. The engine file comes from this website, not from outside.
prepareZXingModule({ overrides: { locateFile: () => engineUrl } });

const OPTIONS = { formats: ['Code128', 'QRCode'], maxNumberOfSymbols: 1 };
const MAX_WIDTH = 1280;

export function createFrameReader(video) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  return async function readFrame() {
    if (video.readyState < video.HAVE_CURRENT_DATA || !video.videoWidth) return null;
    const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const [found] = await readBarcodes(context.getImageData(0, 0, canvas.width, canvas.height), OPTIONS);
    return found?.isValid ? found.text : null;
  };
}
