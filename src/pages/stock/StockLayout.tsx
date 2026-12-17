import { Tabs, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const TAB_ITEMS = [
  { key: '/stock', label: 'Stock levels' },
  { key: '/stock/adjustments', label: 'Adjustments' },
  { key: '/stock/counts', label: 'Counts' },
  { key: '/stock/opening', label: 'Opening stock' },
];

export function StockLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/stock';
  const activeTab =
    TAB_ITEMS.find((tab) => tab.key === normalizedPath) ?? TAB_ITEMS[0];

  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        Stock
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
