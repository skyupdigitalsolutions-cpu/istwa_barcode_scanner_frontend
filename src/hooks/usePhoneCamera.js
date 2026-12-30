import { useEffect, useRef, useState } from 'react';
import { joinComputer, sendPhoneScan } from '../api/phone.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { createId } from '../utils/createId.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';
import { playBeep } from '../utils/playBeep.js';
import { createTabStorage } from '../utils/tabStorage.js';

const storage = createTabStorage('istwa-phone-key');

// The phone's side: joins the computer with the security code, then sends every scan to it.
export function usePhoneCamera() {
  const toast = useToast();
  const [token, setToken] = useState(storage.get);
  const [problem, setProblem] = useState(null);
  const [scans, setScans] = useState([]);
  const [connecting, setConnecting] = useState(false);
  const queue = useRef(Promise.resolve());

  async function connect(code) {
    setConnecting(true);
    setProblem(null);
    try {
      const { token: key } = await joinComputer(code);
      storage.set(key);
      setToken(key);
    } catch (error) {
      setProblem(getErrorMessage(error));
    }
    setConnecting(false);
  }

  // Keeps the screen on while the phone is used as a scanner.
  useEffect(() => {
    if (!token) return undefined;
    let lock = null;
    const keepOn = async () => {
      if (document.visibilityState === 'visible') lock = await navigator.wakeLock?.request('screen').catch(() => null);
    };
    keepOn();
    document.addEventListener('visibilitychange', keepOn);
    return () => {
      document.removeEventListener('visibilitychange', keepOn);
      lock?.release();
    };
  }, [token]);

  async function send(code) {
    const scanId = createId();
    const attempt = () => sendPhoneScan(token, code.trim(), scanId);
    try {
      // One more try after a short network problem. The same scan ID is never counted twice.
      const { name } = await attempt().catch((error) => {
        if (error.response) throw error;
        return attempt();
      });
      playBeep(true);
      navigator.vibrate?.(60);
      setScans((now) => [{ id: scanId, name }, ...now].slice(0, 20));
    } catch (error) {
      playBeep(false);
      navigator.vibrate?.([80, 60, 80]);
      if (error.response?.data?.code === 'PHONE_NOT_CONNECTED') {
        storage.set(null);
        setToken(null);
        setProblem(getErrorMessage(error));
      } else {
        toast.error(error.response?.status === 422 ? 'This is not an ISTWA saree sticker.' : error);
      }
    }
  }

  return {
    token, problem, scans, connecting, connect,
    scan(code) {
      queue.current = queue.current.then(() => send(code));
    },
  };
}
