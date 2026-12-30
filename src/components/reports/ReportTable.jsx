import { Card } from '../ui/Card.jsx';

// columns: [heading, value of a row, is it a number]
export function ReportTable({ title, columns, rows, keyOf, action }) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{title}</h2>{action}</div>
      {rows.length === 0 ? <p className="text-muted">Nothing in these dates.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-line text-sm text-muted">
              <tr>{columns.map(([heading, , isNumber]) => <th key={heading} scope="col" className={isNumber ? 'p-2 text-right font-medium' : 'p-2 font-medium'}>{heading}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={keyOf(row)}>
                  {columns.map(([heading, valueOf, isNumber]) => <td key={heading} className={isNumber ? 'p-2 text-right whitespace-nowrap tabular-nums' : 'p-2'}>{valueOf(row)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
