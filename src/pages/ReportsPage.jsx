import { useState } from 'react';
import { Boxes, Clock, Download, PackagePlus, Printer, Wallet } from 'lucide-react';
import { Link } from 'react-router';
import { formatRupees, paymentLabel, reportQuerySchema } from '#shared';
import { RangePicker, thisMonth } from '../components/reports/RangePicker.jsx';
import { ReportTable } from '../components/reports/ReportTable.jsx';
import { SalesChart } from '../components/reports/SalesChart.jsx';
import { SalesHero } from '../components/reports/SalesHero.jsx';
import { ShareBars } from '../components/reports/ShareBars.jsx';
import { StatTile } from '../components/reports/StatTile.jsx';
import { Button } from '../components/ui/Button.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useReport } from '../hooks/useReport.js';
import { downloadCsv } from '../utils/downloadCsv.js';
import { formatDate } from '../utils/formatDate.js';
import { printPage } from '../utils/printPage.js';

const money = (key) => (row) => formatRupees(row[key]);
const dayColumns = [['Date', (row) => formatDate(row.date)], ['Bills', (row) => row.bills, true], ['Pieces', (row) => row.pieces, true],
  ['Sales', money('sales'), true], ['Cash', money('cash'), true], ['UPI', money('upi'), true], ['Other', money('other'), true], ['Collected', money('collected'), true]];
const pieces = (count) => `${count} ${count === 1 ? 'piece' : 'pieces'}`;

const toCsvRow = (row) => ({ Date: row.date, Bills: row.bills, Pieces: row.pieces, Sales: row.sales / 100, Cash: row.cash / 100,
  UPI: row.upi / 100, Other: row.other / 100, Collected: row.collected / 100 });

function Report({ report }) {
  const { range, sales, collected, pending, purchases, stock, days, sarees, fabrics } = report;
  const share = (amount, total) => `${total > 0 ? Math.round((amount / total) * 100) : 0}% of the total`;
  const methods = Object.entries(collected.methods).sort(([, a], [, b]) => b - a)
    .map(([method, amount]) => ({ key: method, label: paymentLabel(method), size: amount, value: formatRupees(amount), note: share(amount, collected.amount) }));
  const fabricRow = (row) => ({ key: row._id, label: row._id, size: row.amount, value: formatRupees(row.amount), note: pieces(row.pieces) });
  const sareeRow = (row) => ({ key: row._id, label: row.name, size: row.pieces, value: pieces(row.pieces), note: formatRupees(row.amount) });
  const download = (
    <Button variant="secondary" icon={Download} className="print:hidden" disabled={days.length === 0}
      onClick={() => downloadCsv(`istwa-report-${range.from}-to-${range.to}.csv`, days.map(toCsvRow))}>Excel</Button>
  );
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-3">
        <SalesHero sales={sales} />
        <div className="min-w-0 lg:col-span-2"><SalesChart days={days} range={range} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Wallet} label="Money collected" value={formatRupees(collected.amount)}>In these dates</StatTile>
        <StatTile icon={Clock} label="Payment pending now" value={formatRupees(pending.balance)}>
          {pending.bills > 0 ? <Link to="/invoices?show=pending" className="text-brand-600 underline">{pending.bills} {pending.bills === 1 ? 'sale' : 'sales'}</Link> : 'Nothing pending'}
        </StatTile>
        <StatTile icon={PackagePlus} label="Purchases added" value={formatRupees(purchases.amount)}>{pieces(purchases.pieces)}{purchases.gst > 0 && `, with ${formatRupees(purchases.gst)} GST`}</StatTile>
        <StatTile icon={Boxes} label="In stock now" value={pieces(stock.pieces)}>
          Bought for {formatRupees(stock.cost)}.{' '}
          {stock.low > 0 && <Link to="/sarees?show=low" className="text-brand-600 underline">{stock.low} low or out of stock</Link>}
        </StatTile>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <ShareBars title="How customers paid" rows={methods} />
        <ShareBars title="Sales by fabric" rows={fabrics.map(fabricRow)} />
        <ShareBars title="Most sold sarees" rows={sarees.slice(0, 5).map(sareeRow)} />
      </div>
      <ReportTable title="Day by day" columns={dayColumns} rows={days} keyOf={(row) => row.date} action={download} />
    </div>
  );
}

export function ReportsPage() {
  const toast = useToast();
  const [range, setRange] = useState(thisMonth);
  const [shown, setShown] = useState(range);
  const problem = reportQuerySchema.safeParse(range).error?.issues[0].message;
  const report = useReport(shown);

  function change(next) {
    setRange(next);
    if (reportQuerySchema.safeParse(next).success) setShown(next);
  }

  return (
    <>
      <PageHeader title="Reports">
        <Button variant="secondary" icon={Printer} onClick={() => printPage('ISTWA report').catch(toast.error)}>Print</Button>
      </PageHeader>
      <RangePicker range={range} error={problem} onChange={change} />
      <h2 className="mb-3 font-medium">{formatDate(shown.from)} to {formatDate(shown.to)}</h2>
      <QueryView query={report}>{(data) => <Report report={data} />}</QueryView>
    </>
  );
}
