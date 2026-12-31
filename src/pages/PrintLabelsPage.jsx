import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Printer, Tags } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router';
import { LabelEntry } from '../components/labels/LabelEntry.jsx';
import { LabelOptions } from '../components/labels/LabelOptions.jsx';
import { LabelSheet } from '../components/labels/LabelSheet.jsx';
import { A4_SHEET, LABEL_SIZE_OPTIONS } from '../components/labels/labelSizes.js';
import { PrinterHelp } from '../components/labels/PrinterHelp.jsx';
import { SareeLabel } from '../components/labels/SareeLabel.jsx';
import { SheetLabel } from '../components/labels/SheetLabel.jsx';
import { SareePicker } from '../components/sarees/SareePicker.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useSaree } from '../hooks/useSarees.js';
import { useSettings } from '../hooks/useSettings.js';
import { printPage } from '../utils/printPage.js';

const MAX_AT_ONCE = 1000;
const TEST_ENTRIES = [{ count: 1, saree: { _id: 'test', region: 'Region', name: 'Test sticker', barcode: 'IST-SIL-001',
  price: 250000, mrp: 300000 } }];

function LabelEditor({ firstEntries = [], defaultSize }) {
  const toast = useToast();
  const [entries, setEntries] = useState(firstEntries);
  const [size, setSize] = useState(defaultSize);
  const [fields, setFields] = useState({ region: defaultSize !== A4_SHEET, name: defaultSize !== A4_SHEET, price: true, mrp: true });
  const isSheet = size === A4_SHEET;
  const [preparing, setPreparing] = useState(null);
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);

  const pick = (saree) => setEntries((now) =>
    (now.some((entry) => entry.saree._id === saree._id) ? now : [...now, { saree, count: 1 }]));
  const setCount = (id, count) => setEntries((now) => now.map((entry) => (entry.saree._id === id ? { ...entry, count } : entry)));
  const remove = (id) => setEntries((now) => now.filter((entry) => entry.saree._id !== id));

  // An A4 page shows only prices, barcode and code, unless the region and name are ticked.
  function changeSize(next) {
    setSize(next);
    setFields((now) => ({ ...now, region: next !== A4_SHEET, name: next !== A4_SHEET }));
  }

  async function print(kind, message) {
    // The stickers must be on the page before the print window opens.
    flushSync(() => setPreparing(kind));
    try {
      await printPage('ISTWA stickers');
      toast.success(message);
    } catch (problem) {
      toast.error(problem);
    }
    setPreparing(null);
  }

  function printAll() {
    if (total > MAX_AT_ONCE) return toast.warning(`Print at most ${MAX_AT_ONCE} stickers at once. Please reduce the numbers.`);
    return print('all', `${total} ${total === 1 ? 'sticker' : 'stickers'} sent to the print window`);
  }

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-3 print:hidden">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <SareePicker onPick={pick} />
          {entries.length === 0
            ? <EmptyState icon={Tags} message="Search for a saree to print its barcode stickers." />
            : (
              <Card title="Number of stickers">
                <ul className="divide-y divide-line">
                  {entries.map((entry) => (
                    <LabelEntry key={entry.saree._id} entry={entry} onCount={(count) => setCount(entry.saree._id, count)}
                      onRemove={() => remove(entry.saree._id)} />
                  ))}
                </ul>
              </Card>
            )}
        </div>
        <div className="flex flex-col gap-5">
          <Card><LabelOptions size={size} onSizeChange={changeSize} fields={fields} onFieldsChange={setFields} /></Card>
          {entries.length > 0 && (
            <Card title="Preview">
              <div className="flex justify-center overflow-x-auto rounded-lg bg-line p-4">
                {isSheet ? <SheetLabel saree={entries[0].saree} fields={fields} /> : <SareeLabel saree={entries[0].saree} size={size} fields={fields} />}
              </div>
              <p className="mt-3 text-sm text-muted">{isSheet ? 'In the print window, choose A4 paper and 100% scale.' : 'In the print window, choose the sticker printer, 100% scale and no margins.'}</p>
            </Card>
          )}
          <Button icon={Printer} loading={preparing === 'all'} disabled={total === 0 || Boolean(preparing)} onClick={printAll}>
            {total === 0 ? 'Print stickers' : `Print ${total} ${total === 1 ? 'sticker' : 'stickers'}`}
          </Button>
          <PrinterHelp isSheet={isSheet} size={LABEL_SIZE_OPTIONS.find((option) => option.value === size).label} loading={preparing === 'test'}
            onTest={() => print('test', 'Test sticker sent to the print window. Scan it before printing many.')} />
        </div>
      </div>
      <LabelSheet entries={preparing === 'test' ? TEST_ENTRIES : entries} size={size} fields={fields} />
    </>
  );
}

function WithFirstSaree({ id, defaultSize }) {
  const saree = useSaree(id);
  return <QueryView query={saree}>{(data) => <LabelEditor firstEntries={[{ saree: data, count: 1 }]} defaultSize={defaultSize} />}</QueryView>;
}

export function PrintLabelsPage() {
  const [params] = useSearchParams();
  const { state } = useLocation();
  const id = params.get('saree');
  const settings = useSettings();
  return (
    <>
      <PageHeader title="Barcode stickers" />
      <QueryView query={settings}>
        {({ label_size: size }) => (id
          ? <WithFirstSaree key={id} id={id} defaultSize={size} />
          : <LabelEditor firstEntries={state?.entries} defaultSize={size} />)}
      </QueryView>
    </>
  );
}
