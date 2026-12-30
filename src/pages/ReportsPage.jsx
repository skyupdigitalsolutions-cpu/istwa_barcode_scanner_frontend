import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Link } from 'react-router';
import { formatRupees, paymentLabel, reportQuerySchema } from '#shared';
import { FigureCard } from '../components/reports/FigureCard.jsx';
import { RangePicker, thisMonth } from '../components/reports/RangePicker.jsx';
import { ReportTable } from '../components/reports/ReportTable.jsx';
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
const pieceColumns = (heading, nameOf) => [[heading, nameOf], ['Pieces', (row) => row.pieces, true], ['Sales', money('amount'), true]];
const pieces = (count) => `${count} ${count === 1 ? 'piece' : 'pieces'}`;

const toCsvRow = (row) => ({ Date: row.date, Bills: row.bills, Pieces: row.pieces, Sales: row.sales / 100, Cash: row.cash / 100,
  UPI: row.upi / 100, Other: row.other / 100, Collected: row.collected / 100 });

function Report({ report, range }) {
  const { sales, collected, pending, purchases, stock, days, sarees, fabrics } = report;
  const methods = Object.entries(collected.methods).map(([method, amount]) => `${paymentLabel(method)} ${formatRupees(amount)}`).join(', ');
  const download = (
    <Button variant="secondary" icon={Download} className="print:hidden" disabled={days.length === 0}
      onClick={() => downloadCsv(`istwa-report-${range.from}-to-${range.to}.csv`, days.map(toCsvRow))}>Excel</Button>
  );
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <FigureCard label="Sales" value={formatRupees(sales.amount)} note={`${sales.bills} bills, ${pieces(sales.pieces)}`} />
        <FigureCard label="Money collected" value={formatRupees(collected.amount)} note={methods || 'No payments'} />
        <FigureCard label="Payment pending now" value={formatRupees(pending.balance)}
          note={pending.bills > 0 ? <Link to="/invoices?show=pending" className="text-brand-600 underline">{pending.bills} sales</Link> : 'Nothing pending'} />
        <FigureCard label="Purchases" value={formatRupees(purchases.amount)} note={pieces(purchases.pieces)} />
        <FigureCard label="In stock now" value={pieces(stock.pieces)} note={`${stock.designs} designs, bought for ${formatRupees(stock.cost)}`} />
        <FigureCard label="Low or out of stock" value={stock.low}
          note={stock.low > 0 ? <Link to="/sarees?show=low" className="text-brand-600 underline">Show sarees</Link> : 'Nothing to order'} />
      </div>
      <ReportTable title="Day by day" columns={dayColumns} rows={days} keyOf={(row) => row.date} action={download} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <ReportTable title="Most sold sarees" columns={pieceColumns('Saree', (row) => row.name)} rows={sarees} keyOf={(row) => row._id} />
        <ReportTable title="Sales by fabric" columns={pieceColumns('Fabric', (row) => row._id)} rows={fabrics} keyOf={(row) => row._id} />
      </div>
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
      <QueryView query={report}>{(data) => <Report report={data} range={shown} />}</QueryView>
    </>
  );
}
