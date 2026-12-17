import { Tabs, Typography } from 'antd';
import { BusinessSettingsTab } from './BusinessSettingsTab';
import { CompanyProfileTab } from './CompanyProfileTab';
import { DefaultAccountsTab } from './DefaultAccountsTab';
import { FiscalYearTab } from './FiscalYearTab';

const TAB_ITEMS = [
  {
    key: 'company',
    label: 'Company profile',
    children: <CompanyProfileTab />,
  },
  {
    key: 'fiscal-year',
    label: 'Fiscal year',
    children: <FiscalYearTab />,
  },
  {
    key: 'default-accounts',
    label: 'Default accounts',
    children: <DefaultAccountsTab />,
  },
  {
    key: 'business',
    label: 'Business settings',
    children: <BusinessSettingsTab />,
  },
];

export function SettingsPage() {
  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        Settings
      </Typography.Title>
      <Tabs defaultActiveKey="company" items={TAB_ITEMS} destroyOnHidden />
    </div>
  );
}
