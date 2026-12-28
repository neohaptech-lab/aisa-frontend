import { Tabs, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const TAB_ITEMS = [
  { key: '/cash-and-bank', label: 'Accounts' },
  { key: '/cash-and-bank/transfers', label: 'Transfers' },
  { key: '/cash-and-bank/advances', label: 'Customer advances' },
  { key: '/cash-and-bank/receipts', label: 'Receipts' },
  { key: '/cash-and-bank/payments', label: 'Payments' },
  { key: '/cash-and-bank/set-off', label: 'Credit set-off' },
];

export function CashLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/cash-and-bank';
  const activeTab =
    TAB_ITEMS.find((tab) => tab.key === normalizedPath) ?? TAB_ITEMS[0];

  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        Cash and bank
      </Typography.Title>

      <Tabs
        activeKey={activeTab.key}
        items={TAB_ITEMS}
        onChange={(nextKey) => navigate(nextKey)}
        style={{ marginBottom: 16 }}
      />

      <Outlet />
    </div>
  );
}
