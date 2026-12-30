import { useState } from 'react';
import { ImportCheck } from '../components/import/ImportCheck.jsx';
import { ImportFilePicker } from '../components/import/ImportFilePicker.jsx';
import { ImportResult } from '../components/import/ImportResult.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useImportSarees } from '../hooks/useImportSarees.js';
import { useSettings } from '../hooks/useSettings.js';
import { checkImport } from '../utils/checkImport.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';
import { readTable } from '../utils/readTable.js';

function ImportSteps({ gstRates }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const importer = useImportSarees();

  async function open(file) {
    setError(null);
    try {
      setRows(checkImport(await readTable(file), gstRates));
    } catch (problem) {
      setError(getErrorMessage(problem));
    }
  }

  function reset() {
    importer.reset();
    setRows(null);
  }

  if (importer.data) return <ImportResult results={importer.data} onAgain={reset} />;
  if (!rows) return <ImportFilePicker error={error} onFile={open} />;
  return <ImportCheck rows={rows} importing={importer.isPending} done={importer.done} onImport={importer.mutate} onReset={reset} />;
}

export function ImportSareesPage() {
  const settings = useSettings();
  return (
    <>
      <PageHeader title="Import sarees" />
      <QueryView query={settings}>{({ gst_rates: gstRates }) => <ImportSteps gstRates={gstRates} />}</QueryView>
    </>
  );
}
