import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Copy, RefreshCw } from 'lucide-react';
import { pairPhone } from '../../api/phone.api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../utils/getErrorMessage.js';
import { isLocalAddress, phoneAddresses } from '../../utils/phoneAddresses.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';

const addresses = phoneAddresses();

function PhoneLink({ link }) {
  const toast = useToast();
  const copy = () => navigator.clipboard.writeText(link)
    .then(() => toast.success('Link copied'), () => toast.error('The link could not be copied. Type it on the phone.'));
  return (
    <div className="mt-1 flex items-center gap-1 rounded-lg border border-line bg-canvas pl-3">
      <span className="min-w-0 flex-1 py-2 font-medium break-all">{link}</span>
      <IconButton icon={Copy} label="Copy link" onClick={copy} />
    </div>
  );
}

function PhoneSteps({ pairing, isLocal }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <img src={`data:image/svg+xml,${encodeURIComponent(pairing.qr)}`} alt="QR code that opens the scanner page" className="size-40 shrink-0 rounded-lg border border-line" />
        <div className="w-full min-w-0">
          <h3 className="font-medium">1. Open this link on the phone</h3>
          <p className="text-sm text-muted">Scan the QR with the phone&apos;s camera, or type the link.</p>
          <PhoneLink link={pairing.link} />
        </div>
      </div>
      <div>
        <h3 className="font-medium">2. Enter this security code on the phone</h3>
        <p className="mt-2 rounded-lg bg-brand-50 py-3 text-center text-4xl font-semibold tracking-widest text-brand-900 tabular-nums">
          {pairing.code.slice(0, 3)} {pairing.code.slice(3)}
        </p>
      </div>
      {isLocal && (
        <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">
          Use the same Wi-Fi on the phone and this computer. The phone shows a safety warning, because this address is only
          inside your shop: tap Advanced or Show details, then continue.
        </p>
      )}
    </div>
  );
}

export function PhoneDialog({ onPaired, onClose }) {
  const [address, setAddress] = useState(addresses[0]);
  const asked = useRef(null);
  const pair = useMutation({ mutationFn: pairPhone, onSuccess: ({ id }) => onPaired(id) });
  const create = useEffectEvent((value) => pair.mutate(value));

  useEffect(() => {
    if (!address || asked.current === address) return;
    asked.current = address;
    create(address);
  }, [address]);

  return (
    <Modal title="Use phone as scanner" onClose={onClose}>
      {!address && <p role="alert" className="text-danger">This computer is not on a Wi-Fi network. Connect it to the same Wi-Fi as the phone, then start the frontend again.</p>}
      {pair.isError && <p role="alert" className="mb-3 rounded-lg bg-danger-soft p-3 text-danger">{getErrorMessage(pair.error)}</p>}
      {pair.data && <PhoneSteps pairing={pair.data} isLocal={isLocalAddress(address)} />}
      {addresses.length > 1 && (
        <div className="mt-4">
          <FormField label="If the link does not open, try another address">
            {(field) => <Select {...field} value={address} options={addresses.map((value) => ({ value, label: value }))}
              onChange={(event) => setAddress(event.target.value)} />}
          </FormField>
        </div>
      )}
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">The code works once, for 5 minutes.</p>
        <Button variant="secondary" icon={RefreshCw} loading={pair.isPending} disabled={!address} onClick={() => pair.mutate(address)}>New code</Button>
      </div>
    </Modal>
  );
}
