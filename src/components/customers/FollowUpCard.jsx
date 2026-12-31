import { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { useFollowUps } from '../../hooks/useFollowUps.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { QueryView } from '../ui/QueryView.jsx';
import { FollowUpDialog } from './FollowUpDialog.jsx';
import { FollowUpList } from './FollowUpList.jsx';

// Follow-ups of one customer or one bill. Shown on the screen only.
export function FollowUpCard({ filter, owner, problem }) {
  const [adding, setAdding] = useState(false);
  const followUps = useFollowUps({ ...filter, show: 'all', limit: 100 });
  return (
    <Card title="Follow-ups" className="mb-5 print:hidden">
      <QueryView query={followUps}>
        {({ rows }) => (rows.length > 0 ? <FollowUpList rows={rows} /> : <p className="text-muted">{problem ?? 'No follow-ups yet.'}</p>)}
      </QueryView>
      {!problem && <Button variant="secondary" icon={CalendarPlus} className="mt-4" onClick={() => setAdding(true)}>Add follow-up</Button>}
      {adding && <FollowUpDialog owner={owner} onClose={() => setAdding(false)} />}
    </Card>
  );
}
