import { Tabs } from '../ui/Tabs.jsx';

const items = [{ to: '/sarees/import', label: 'New sarees' }, { to: '/purchases/import', label: 'Purchases (add stock)' }];

export function ImportTabs() {
  return <Tabs label="What to import" items={items} />;
}
