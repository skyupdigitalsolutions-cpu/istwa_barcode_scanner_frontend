import { useState } from 'react';
import { useImportRows } from '../../hooks/useImportRows.js';
import { getErrorMessage } from '../../utils/getErrorMessage.js';
import { readTable } from '../../utils/readTable.js';
import { ImportCheck } from './ImportCheck.jsx';
import { ImportFilePicker } from './ImportFilePicker.jsx';

// Choose a file, check it, import it. Used for new sarees and for purchases.
export function ImportSteps({ help, sheet, names, columns, check, send, toValues, Result }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const importer = useImportRows({ send, toValues, names });

  async function open(file) {
    setError(null);
    try {
      setRows(check(await readTable(file)));
    } catch (problem) {
      setError(getErrorMessage(problem));
    }
  }

  function reset() {
    importer.reset();
    setRows(null);
  }

  if (importer.data) return <Result results={importer.data} onAgain={reset} />;
  if (!rows) return <ImportFilePicker help={help} sheet={sheet} error={error} onFile={open} />;
  return <ImportCheck columns={columns} names={names} rows={rows} importing={importer.isPending} done={importer.done} onImport={importer.mutate} onReset={reset} />;
}
