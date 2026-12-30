import { TickBox } from './TickBox.jsx';

function RowTick({ row, selection }) {
  return <TickBox label={`Select ${selection.nameOf(row)}`} checked={selection.has(row)} onChange={(ticked) => selection.change([row], ticked)} />;
}

function AllTick({ rows, selection }) {
  const count = rows.filter(selection.has).length;
  return (
    <TickBox label="Select all on this page" checked={count > 0 && count === rows.length} partly={count > 0}
      onChange={(ticked) => selection.change(rows, ticked)} />
  );
}

function Cards({ columns, rows, actions, selection }) {
  const [main, ...others] = columns;
  return (
    <div className="md:hidden">
      {selection && <div className="mb-2 flex items-center"><AllTick rows={rows} selection={selection} /><span aria-hidden>Select all on this page</span></div>}
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row._id} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start gap-1">
              {selection && <div className="-ml-3"><RowTick row={row} selection={selection} /></div>}
              <div className="min-w-0 flex-1 font-medium">{main.render(row)}</div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {others.map((column) => (
                <div key={column.header}>
                  <dt className="text-muted">{column.header}</dt>
                  <dd className="break-words">{column.render(row)}</dd>
                </div>
              ))}
            </dl>
            {actions && <div className="-mx-2 mt-2 flex justify-end border-t border-line pt-2">{actions(row)}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Table({ columns, rows, actions, selection }) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
      <table className="w-full text-left">
        <thead className="border-b border-line bg-canvas text-sm text-muted">
          <tr>
            {selection && <th scope="col" className="w-12 pl-2"><AllTick rows={rows} selection={selection} /></th>}
            {columns.map((column) => <th key={column.header} scope="col" className="px-4 py-3 font-medium">{column.header}</th>)}
            {actions && <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row._id} className={selection?.has(row) ? 'bg-brand-50' : undefined}>
              {selection && <td className="pl-2"><RowTick row={row} selection={selection} /></td>}
              {columns.map((column) => <td key={column.header} className="px-4 py-3">{column.render(row)}</td>)}
              {actions && <td className="px-2 py-1"><div className="flex justify-end">{actions(row)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Cards on a phone, table on larger screens. Give 'selection' to show tick boxes.
export function DataList(props) {
  return (
    <>
      <Cards {...props} />
      <Table {...props} />
    </>
  );
}
