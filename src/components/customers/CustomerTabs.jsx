import { Tabs } from '../ui/Tabs.jsx';

const items = [{ to: '/customers', label: 'Customers' }, { to: '/customers/follow-ups', label: 'Follow-ups' }];

export function CustomerTabs() {
  return <Tabs label="Customers" items={items} />;
}
