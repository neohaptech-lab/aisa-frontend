import { Tabs, Typography } from 'antd';
import { PartnersTab } from './PartnersTab';
import { RatiosTab } from './RatiosTab';
import { TransactionsTab } from './TransactionsTab';

const TAB_ITEMS = [
  { key: 'partners', label: 'Partners', children: <PartnersTab /> },
  { key: 'ratios', label: 'Sharing ratios', children: <RatiosTab /> },
  {
    key: 'transactions',
    label: 'Capital and drawings',
    children: <TransactionsTab />,
  },
];

export function PartnersPage() {
  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        Partners
      </Typography.Title>
      <Tabs defaultActiveKey="partners" items={TAB_ITEMS} destroyOnHidden />
    </div>
  );
}
