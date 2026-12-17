import { Tabs, Typography } from 'antd';
import { DonationRuleTab } from './DonationRuleTab';
import { DonationsTab } from './DonationsTab';

const TAB_ITEMS = [
  { key: 'donations', label: 'Donations', children: <DonationsTab /> },
  {
    key: 'rule',
    label: 'Donation rule',
    children: <DonationRuleTab />,
  },
];

export function DonationsPage() {
  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        Donations
      </Typography.Title>
      <Tabs defaultActiveKey="donations" items={TAB_ITEMS} destroyOnHidden />
    </div>
  );
}
