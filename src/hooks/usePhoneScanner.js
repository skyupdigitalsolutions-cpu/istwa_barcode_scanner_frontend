import { useEffect, useEffectEvent, useState } from 'react';
import { disconnectPhone, openPhoneEvents } from '../api/phone.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { createTabStorage } from '../utils/tabStorage.js';

const RETRY_TIME = 1500;
const MAX_FAILURES = 4;
const storage = createTabStorage('istwa-phone-scanner');
// The last event received, so scans made while this screen was closed are collected when it opens again.
const lastEvent = createTabStorage('istwa-phone-last-event');

// The computer's side: receives sarees scanned on the connected phone.
export function usePhoneScanner(onScan) {
  const toast = useToast();
  const [id, setId] = useState(storage.get);
  const [connected, setConnected] = useState(false);
  const receive = useEffectEvent(onScan);

  function change(next) {
    storage.set(next);
    lastEvent.set(null);
    setConnected(false);
    setId(next);
  }
  const joined = useEffectEvent(() => {
    setConnected(true);
    toast.success('Phone connected. Scan a sticker with it.');
  });
  const lost = useEffectEvent(() => {
    if (connected) toast.warning('The phone is no longer connected. Connect it again.');
    change(null);
  });

  useEffect(() => {
    if (!id) return undefined;
    let events = null;
    let timer = null;
    let failures = 0;

    function open() {
      events = openPhoneEvents(id, lastEvent.get() ?? 0);
      events.addEventListener('state', (event) => {
        failures = 0;
        setConnected(JSON.parse(event.data).connected);
      });
      events.addEventListener('joined', (event) => {
        lastEvent.set(event.lastEventId);
        joined();
      });
      events.addEventListener('scan', (event) => {
        lastEvent.set(event.lastEventId);
        receive(JSON.parse(event.data));
      });
      // The browser reconnects by itself unless the state is CLOSED, for example while the server restarts.
      events.addEventListener('error', () => {
        if (events.readyState !== EventSource.CLOSED) return;
        failures += 1;
        timer = setTimeout(() => (failures > MAX_FAILURES ? lost() : open()), RETRY_TIME);
      });
    }

    open();
    return () => {
      clearTimeout(timer);
      events.close();
    };
  }, [id]);

  return {
    connected,
    start: change,
    stop() {
      if (id) disconnectPhone(id).catch(() => {});
      change(null);
    },
  };
}
