import { useEffect, useMemo, useState } from 'react';
import {
  AccountBookOutlined,
  AppstoreOutlined,
  BankOutlined,
  BarChartOutlined,
  BookOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  KeyOutlined,
  LogoutOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import {
  Button,
  Dropdown,
  Layout,
  Menu,
  Skeleton,
  Typography,
  theme,
  type MenuProps,
} from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '../api';
import aisaMark from '../assets/brand/aisa-mark.svg';

const BASE_NAV_ITEMS: NonNullable<MenuProps['items']> = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/sales', icon: <ShoppingCartOutlined />, label: 'Sales' },
  { key: '/purchases', icon: <ShoppingOutlined />, label: 'Purchases' },
  { key: '/parties', icon: <TeamOutlined />, label: 'Parties' },
  { key: '/items', icon: <AppstoreOutlined />, label: 'Items' },
  { key: '/stock', icon: <DatabaseOutlined />, label: 'Stock' },
  { key: '/cash-and-bank', icon: <BankOutlined />, label: 'Cash and bank' },
  { key: '/partners', icon: <UsergroupAddOutlined />, label: 'Partners' },
  { key: '/loans', icon: <WalletOutlined />, label: 'Loans' },
  {
    key: '/income-and-expenses',
    icon: <AccountBookOutlined />,
    label: 'Income and expenses',
  },
  {
    key: 'accounting',
    icon: <BookOutlined />,
    label: 'Accounting',
    children: [
      { key: '/accounting/accounts', label: 'Chart of accounts' },
      { key: '/accounting/opening-balances', label: 'Opening balances' },
      { key: '/accounting/journals', label: 'Journal vouchers' },
      { key: '/accounting/commission', label: 'Commission' },
      { key: '/accounting/donations', label: 'Donations' },
    ],
  },
  { key: '/reports', icon: <BarChartOutlined />, label: 'Reports' },
];

const SETTINGS_GROUP_ITEM: NonNullable<MenuProps['items']>[number] = {
  key: 'settings-group',
  icon: <SettingOutlined />,
  label: 'Settings',
  children: [
    { key: '/settings', label: 'Settings' },
    { key: '/settings/users', label: 'Users' },
    { key: '/closing', label: 'Period closing' },
    { key: '/audit', label: 'Audit trail' },
    { key: '/backup', label: 'Backup & restore' },
  ],
};

const NAV_KEYS = [
  '/dashboard',
  '/sales',
  '/purchases',
  '/parties',
  '/items',
  '/stock',
  '/cash-and-bank',
  '/partners',
  '/loans',
  '/income-and-expenses',
  '/accounting/accounts',
  '/accounting/opening-balances',
  '/accounting/journals',
  '/accounting/commission',
  '/accounting/donations',
  '/reports',
  '/settings/users',
  '/settings',
  '/closing',
  '/audit',
  '/backup',
];

function getSelectedKeys(pathname: string): string[] {
  const matched = NAV_KEYS.find(
    (key) => pathname === key || pathname.startsWith(`${key}/`),
  );
  return matched ? [matched] : [];
}

export function AppShell() {
  const { token } = theme.useToken();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: user, isPending: isUserPending } = useCurrentUser(true);
  const logoutMutation = useLogout();

  const isAdministrator = user?.role === 'administrator';

  const navItems = useMemo<MenuProps['items']>(
    () =>
      isAdministrator
        ? [...BASE_NAV_ITEMS, SETTINGS_GROUP_ITEM]
        : BASE_NAV_ITEMS,
    [isAdministrator],
  );

  const selectedKeys = getSelectedKeys(location.pathname);
  const [openKeys, setOpenKeys] = useState<string[]>(['accounting']);

  useEffect(() => {
    if (location.pathname.startsWith('/accounting/')) {
      setOpenKeys((prev) =>
        prev.includes('accounting') ? prev : [...prev, 'accounting'],
      );
    }
    if (
      location.pathname === '/settings' ||
      location.pathname.startsWith('/settings/') ||
      location.pathname === '/closing' ||
      location.pathname === '/audit' ||
      location.pathname === '/backup'
    ) {
      setOpenKeys((prev) =>
        prev.includes('settings-group') ? prev : [...prev, 'settings-group'],
      );
    }
  }, [location.pathname]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        navigate('/login', { replace: true });
      },
    });
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: '/account/password',
      icon: <KeyOutlined />,
      label: 'Change password',
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider
        width={232}
        theme="light"
        style={{
          borderRight: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <div
          style={{
            height: 56,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <img
            src={aisaMark}
            alt="AISA"
            style={{ width: 32, height: 32, display: 'block' }}
          />
          <Typography.Text
            strong
            style={{
              fontSize: 16,
              letterSpacing: '0.08em',
              color: token.colorPrimary,
            }}
          >
            AISA
          </Typography.Text>
        </div>

        <Menu
          mode="inline"
          selectedKeys={selectedKeys}
          openKeys={openKeys}
          onOpenChange={(keys) => setOpenKeys(keys)}
          items={navItems}
          onClick={({ key }) => {
            if (key.startsWith('/')) {
              navigate(key);
            }
          }}
          style={{ borderInlineEnd: 0, padding: 8 }}
        />
      </Layout.Sider>

      <Layout>
        <Layout.Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 16,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          {isUserPending ? (
            <Skeleton.Input active size="small" style={{ width: 120 }} />
          ) : (
            <Dropdown
              trigger={['hover']}
              menu={{
                items: userMenuItems,
                onClick: () => navigate('/account/password'),
              }}
            >
              <Button
                type="text"
                icon={<UserOutlined />}
                onClick={() => navigate('/account/password')}
              >
                {user?.full_name ?? user?.username ?? ''}
              </Button>
            </Dropdown>
          )}

          <Button
            icon={<LogoutOutlined />}
            loading={logoutMutation.isPending}
            onClick={handleLogout}
          >
            Log out
          </Button>
        </Layout.Header>

        <Layout.Content style={{ padding: 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
