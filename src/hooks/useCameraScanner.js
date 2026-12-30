import { useEffect, useEffectEvent, useRef, useState } from 'react';

const TIME_BETWEEN_FRAMES = 80;
const SAME_CODE_WAIT = 2000;

const cameraMessage = (error) => (error?.name === 'NotAllowedError'
  ? 'Camera is blocked. Allow the camera in your browser settings, or type the barcode.'
  : 'The camera cannot be opened. Close other camera apps, or type the barcode.');

const openCamera = (facing) => navigator.mediaDevices.getUserMedia({
  audio: false,
  video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
});

export function useCameraScanner(onScan) {
  const videoRef = useRef(null);
  const trackRef = useRef(null);
  const [facing, setFacing] = useState('environment');
  const [torch, setTorch] = useState({ available: false, on: false });
  const [error, setError] = useState(null);
  const scan = useEffectEvent(onScan);

  useEffect(() => {
    let stopped = false;
    let stream = null;
    let timer = null;
    let last = { code: null, time: 0 };

    // A label that stays in view counts once. It counts again after 2 seconds out of view.
    function report(code) {
      const now = Date.now();
      const isRepeat = code === last.code && now - last.time < SAME_CODE_WAIT;
      last = { code, time: now };
      if (!isRepeat) scan(code);
    }

    async function start() {
      try {
        const [{ createFrameReader }, camera] = await Promise.all([
          import('../utils/barcodeReader.js'), openCamera(facing)]);
        stream = camera;
        if (stopped) return stream.getTracks().forEach((track) => track.stop());
        [trackRef.current] = stream.getVideoTracks();
        setTorch({ available: Boolean(trackRef.current.getCapabilities?.().torch), on: false });

        const video = videoRef.current;
        video.srcObject = stream;
        await video.play();
        const readFrame = createFrameReader(video);
        const next = async () => {
          const code = await readFrame();
          if (stopped) return;
          if (code) report(code);
          timer = setTimeout(next, TIME_BETWEEN_FRAMES);
        };
        return next();
      } catch (problem) {
        if (!stopped) setError(cameraMessage(problem));
        return undefined;
      }
    }

    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      trackRef.current = null;
    };
  }, [facing]);

  return {
    videoRef, error, torch,
    switchCamera: () => setFacing((now) => (now === 'environment' ? 'user' : 'environment')),
    async toggleTorch() {
      const on = !torch.on;
      await trackRef.current?.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {});
      setTorch((now) => ({ ...now, on }));
    },
  };
}
