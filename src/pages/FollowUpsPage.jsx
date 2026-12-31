import { useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { CustomerTabs } from '../components/customers/CustomerTabs.jsx';
import { FollowUpList } from '../components/customers/FollowUpList.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { Select } from '../components/ui/Select.jsx';
import { useFollowUps } from '../hooks/useFollowUps.js';

const choices = [{ value: 'open', label: 'All open' }, { value: 'due', label: 'Today and late' }, { value: 'done', label: 'Done' }];

export function FollowUpsPage() {
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const asked = params.get('show');
  const show = choices.some(({ value }) => value === asked) ? asked : 'open';
  const followUps = useFollowUps({ show, page });
  return (
    <>
      <PageHeader title="Customers" />
      <CustomerTabs />
      <Select aria-label="Show" className="mb-4 sm:w-56" options={choices} value={show}
        onChange={(event) => { setParams({ show: event.target.value }, { replace: true }); setPage(1); }} />
      <QueryView query={followUps}>
        {({ rows, total }) => (rows.length === 0
          ? <EmptyState icon={CalendarCheck} message="No follow-ups here. Add one on a bill or on a customer's page." />
          : <><Card><FollowUpList rows={rows} showCustomer /></Card><Pagination page={page} total={total} onChange={setPage} /></>)}
      </QueryView>
    </>
  );
}
