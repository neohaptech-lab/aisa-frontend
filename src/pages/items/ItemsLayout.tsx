import { Tabs, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const TAB_ITEMS = [
  { key: '/items', label: 'Items', title: 'Items' },
  { key: '/items/sets', label: 'Item sets', title: 'Item sets' },
  { key: '/items/categories', label: 'Categories', title: 'Categories' },
  { key: '/items/units', label: 'Units', title: 'Units' },
];

export function ItemsLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/items';
  const activeTab =
    TAB_ITEMS.find((tab) => tab.key === normalizedPath) ?? TAB_ITEMS[0];

  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        {activeTab.title}
      </Typography.Title>

      <Tabs
        activeKey={activeTab.key}
        items={TAB_ITEMS.map(({ key, label }) => ({ key, label }))}
        onChange={(nextKey) => navigate(nextKey)}
        style={{ marginBottom: 16 }}
      />

      <Outlet />
    </div>
  );
}
