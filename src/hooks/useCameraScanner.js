import { useEffect, useEffectEvent, useRef, useState } from 'react';

const TIME_BETWEEN_FRAMES = 25;
const SAME_CODE_WAIT = 1200;
const HINT_AFTER = 5000;
const REPEAT_HINT_AFTER = 2000;
const SIZE = { width: { ideal: 1920 }, height: { ideal: 1080 } };

const cameraMessage = (error) => (error?.name === 'NotAllowedError'
  ? 'Camera is blocked. Allow the camera in your browser settings, or type the barcode.'
  : 'The camera cannot be opened. Close other camera apps and try again, or type the barcode.');

const openCamera = (facing) => navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, ...SIZE } });

// Not every camera has these options. Each call replaces the earlier ones, so the picture size is always given again.
function setCamera(track, { torch, zoom }) {
  const can = track?.getCapabilities?.() ?? {};
  const options = { ...(can.focusMode?.includes('continuous') && { focusMode: 'continuous' }), ...(can.torch && { torch }),
    ...(can.zoom && { zoom: Math.min(can.zoom.max, Math.max(can.zoom.min, zoom)) }) };
  return track?.applyConstraints({ ...SIZE, advanced: [options] }).catch(() => {});
}

export function useCameraScanner(onScan) {
  const videoRef = useRef(null);
  const trackRef = useRef(null);
  const [source, setSource] = useState({ facing: 'environment', attempt: 0 });
  const [can, setCan] = useState({ torch: false, zoom: false });
  const [options, setOptions] = useState({ torch: false, zoom: 1 });
  const [error, setError] = useState(null);
  const [hint, setHint] = useState(null);
  const scan = useEffectEvent(onScan);
  const applyOptions = useEffectEvent((track) => setCamera(track, options));

  // Opens the camera again, with the other camera if wanted.
  function restart(facing) {
    setError(null);
    setHint(null);
    setSource((now) => ({ facing: facing ?? now.facing, attempt: now.attempt + 1 }));
  }
  const reopen = useEffectEvent(() => restart());

  useEffect(() => {
    let stopped = false;
    let stream = null;
    let timer = null;
    let last = { code: null, time: 0, since: 0 };
    let lastRead = Date.now();

    // A label that stays in view counts once. It counts again after about a second out of view.
    function report(code) {
      const now = Date.now();
      const isRepeat = code === last.code && now - last.time < SAME_CODE_WAIT;
      last = { code, time: now, since: isRepeat ? last.since : now };
      setHint(isRepeat && now - last.since > REPEAT_HINT_AFTER ? 'repeat' : null);
      if (!isRepeat) scan(code);
    }

    function handle(result) {
      if (result) lastRead = Date.now();
      if (result?.code) report(result.code);
      else if (result?.other) setHint('other');
      else if (Date.now() - lastRead > HINT_AFTER) setHint('slow');
    }

    async function start() {
      try {
        const [{ createFrameReader }, camera] = await Promise.all([
          import('../utils/barcodeReader.js'), openCamera(source.facing)]);
        stream = camera;
        if (stopped) return stream.getTracks().forEach((track) => track.stop());
        const [track] = stream.getVideoTracks();
        trackRef.current = track;
        // Another app took the camera, or the phone was locked.
        track.addEventListener('ended', () => !stopped && document.visibilityState === 'visible' && reopen());
        applyOptions(track);
        const abilities = track.getCapabilities?.() ?? {};
        setCan({ torch: Boolean(abilities.torch), zoom: abilities.zoom?.max >= 2 });

        const video = videoRef.current;
        video.srcObject = stream;
        await video.play();
        const readFrame = await createFrameReader(video);
        lastRead = Date.now();
        const next = async () => {
          // One picture that cannot be checked must not stop the scanner.
          const result = await readFrame().catch(() => null);
          if (stopped) return;
          handle(result);
          timer = setTimeout(next, TIME_BETWEEN_FRAMES);
        };
        return stopped ? undefined : next();
      } catch (problem) {
        if (!stopped) setError(cameraMessage(problem));
        return undefined;
      }
    }

    // Phones freeze the camera while another app is open or the screen is off.
    const onVisible = () => document.visibilityState === 'visible' && reopen();
    document.addEventListener('visibilitychange', onVisible);
    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      stream?.getTracks().forEach((track) => track.stop());
      trackRef.current = null;
    };
  }, [source]);

  function change(next) {
    const wanted = { ...options, ...next };
    setOptions(wanted);
    setCamera(trackRef.current, wanted);
  }

  return {
    videoRef, error, hint, can, options,
    retry: () => restart(),
    switchCamera: () => restart(source.facing === 'environment' ? 'user' : 'environment'),
    toggleTorch: () => change({ torch: !options.torch }),
    toggleZoom: () => change({ zoom: options.zoom === 1 ? 2 : 1 }),
  };
}
