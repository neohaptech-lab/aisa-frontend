import { Tabs, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const TAB_ITEMS = [
  { key: '/income-and-expenses', label: 'Expenses' },
  { key: '/income-and-expenses/other-income', label: 'Other income' },
];

export function IncomeExpensesLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const normalizedPath =
    location.pathname.replace(/\/+$/, '') || '/income-and-expenses';
  const activeTab =
    TAB_ITEMS.find((tab) => tab.key === normalizedPath) ?? TAB_ITEMS[0];

  return (
    <div>
      <Typography.Title
        level={2}
        style={{
          fontSize: 20,
          fontWeight: 600,
          marginTop: 0,
          marginBottom: 16,
        }}
      >
        Income and expenses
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
