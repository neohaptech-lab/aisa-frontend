import { useEffect, useMemo, useState } from 'react';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Popconfirm,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ACCOUNT_TYPE_LABELS,
  useAccountTree,
  useActivateAccount,
  useDeactivateAccount,
  type Account,
  type AccountTreeNode,
  type AccountType,
} from '../../api/accounts';
import { parseApiError } from '../../api/errors';
import { NatureTag } from '../../components/AccountSelect';
import { useDebouncedValue } from '../partners/useDebouncedValue';
import { AccountFormDrawer } from './AccountFormDrawer';

const ACCOUNT_TYPE_OPTIONS: { label: string; value: AccountType }[] = [
  { label: 'Asset', value: 'asset' },
  { label: 'Liability', value: 'liability' },
  { label: 'Equity', value: 'equity' },
  { label: 'Income', value: 'income' },
  { label: 'Expense', value: 'expense' },
];

const STATUS_OPTIONS: { label: string; value: 'active' | 'inactive' }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

function collectExpandableIds(nodes: AccountTreeNode[]): number[] {
  const keys: number[] = [];
  const walk = (list: AccountTreeNode[]) => {
    for (const node of list) {
      if (node.children && node.children.length > 0) {
        keys.push(node.id);
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return keys;
}

export function ChartOfAccountsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const [accountType, setAccountType] = useState<AccountType | undefined>();
  const [statusFilter, setStatusFilter] = useState<
    'active' | 'inactive' | undefined
  >();

  const [expandedRowKeys, setExpandedRowKeys] = useState<number[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<number | null>(null);
  const [togglingAccountId, setTogglingAccountId] = useState<number | null>(
    null,
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const activateMutation = useActivateAccount();
  const deactivateMutation = useDeactivateAccount();

  const { data, isPending, isError, error, refetch, isFetching } =
    useAccountTree({
      search: debouncedSearch,
      account_type: accountType,
      is_active:
        statusFilter === undefined ? undefined : statusFilter === 'active',
    });

  const allExpandableKeys = useMemo(
    () => collectExpandableIds(data ?? []),
    [data],
  );

  useEffect(() => {
    if (data) {
      setExpandedRowKeys(collectExpandableIds(data));
    }
  }, [data]);

  const handleOpenCreate = () => {
    setEditingAccountId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (id: number) => {
    setEditingAccountId(id);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingAccountId(null);
  };

  const handleSaved = (savedAccount: Account) => {
    setActionError(null);
    messageApi.success('Account saved');
    if (savedAccount.warnings && savedAccount.warnings.length > 0) {
      notificationApi.warning({
        title: 'Account saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {savedAccount.warnings.map((w, idx) => (
              <li key={`${w.code}-${idx}`}>{w.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const handleDeactivate = async (id: number) => {
    setActionError(null);
    setTogglingAccountId(id);
    try {
      await deactivateMutation.mutateAsync(id);
      await refetch();
      messageApi.success('Account deactivated');
    } catch (err) {
      const msg = parseApiError(err).message;
      setActionError(msg);
      messageApi.error(msg);
    } finally {
      setTogglingAccountId(null);
    }
  };

  const handleActivate = async (id: number) => {
    setActionError(null);
    setTogglingAccountId(id);
    try {
      await activateMutation.mutateAsync(id);
      await refetch();
      messageApi.success('Account activated');
    } catch (err) {
      const msg = parseApiError(err).message;
      setActionError(msg);
      messageApi.error(msg);
    } finally {
      setTogglingAccountId(null);
    }
  };

  const columns: ColumnsType<AccountTreeNode> = useMemo(
    () => [
      {
        title: 'Code',
        dataIndex: 'code',
        key: 'code',
        width: 200,
        render: (value: string, record) =>
          record.level !== 'ledger' ? (
            <Typography.Text strong>{value}</Typography.Text>
          ) : (
            value
          ),
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        render: (value: string, record) =>
          record.level !== 'ledger' ? (
            <Typography.Text strong>{value}</Typography.Text>
          ) : (
            value
          ),
      },
      {
        title: 'Type',
        dataIndex: 'account_type',
        key: 'account_type',
        width: 140,
        render: (value: AccountType) => ACCOUNT_TYPE_LABELS[value],
      },
      {
        title: 'Direct or indirect',
        key: 'nature',
        width: 160,
        render: (_, record) => {
          const isIncomeOrExpense =
            record.account_type === 'income' ||
            record.account_type === 'expense';
          if (!isIncomeOrExpense || !record.nature) {
            return '-';
          }
          return <NatureTag nature={record.nature} />;
        },
      },
      {
        title: 'Status',
        dataIndex: 'is_active',
        key: 'is_active',
        width: 120,
        render: (isActive: boolean) =>
          isActive ? (
            <Tag color="success">Active</Tag>
          ) : (
            <Tag color="default">Inactive</Tag>
          ),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 180,
        render: (_, record) => {
          if (record.level === 'type') {
            return null;
          }
          const isToggling = togglingAccountId === record.id;
          return (
            <Space size={4}>
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleOpenEdit(record.id)}
              >
                Edit
              </Button>
              {record.is_active ? (
                <Popconfirm
                  title="Deactivate this account? Its history stays, but it can no longer be used in new entries."
                  okText="Deactivate"
                  cancelText="Cancel"
                  okButtonProps={{
                    danger: true,
                    loading: deactivateMutation.isPending && isToggling,
                  }}
                  onConfirm={() => {
                    void handleDeactivate(record.id);
                  }}
                >
                  <Button
                    type="link"
                    size="small"
                    danger
                    loading={deactivateMutation.isPending && isToggling}
                  >
                    Deactivate
                  </Button>
                </Popconfirm>
              ) : (
                <Popconfirm
                  title="Activate this account?"
                  okText="Activate"
                  cancelText="Cancel"
                  okButtonProps={{
                    loading: activateMutation.isPending && isToggling,
                  }}
                  onConfirm={() => {
                    void handleActivate(record.id);
                  }}
                >
                  <Button
                    type="link"
                    size="small"
                    loading={activateMutation.isPending && isToggling}
                  >
                    Activate
                  </Button>
                </Popconfirm>
              )}
            </Space>
          );
        },
      },
    ],
    [
      togglingAccountId,
      deactivateMutation.isPending,
      activateMutation.isPending,
    ],
  );

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 24 }}
      >
        Chart of accounts
      </Typography.Title>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <Space wrap size={12}>
          <Input.Search
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onSearch={(value) => setSearchInput(value)}
            placeholder="Search by code or name"
            allowClear
            style={{ width: 260 }}
          />
          <Select<AccountType>
            value={accountType}
            onChange={(value) => setAccountType(value)}
            allowClear
            placeholder="Account type"
            style={{ width: 160 }}
            options={ACCOUNT_TYPE_OPTIONS}
          />
          <Select<'active' | 'inactive'>
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            allowClear
            placeholder="Status"
            style={{ width: 140 }}
            options={STATUS_OPTIONS}
          />
          {allExpandableKeys.length > 0 && (
            <Space size={8}>
              <Button onClick={() => setExpandedRowKeys(allExpandableKeys)}>
                Expand all
              </Button>
              <Button onClick={() => setExpandedRowKeys([])}>
                Collapse all
              </Button>
            </Space>
          )}
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          New account
        </Button>
      </div>

      {actionError && (
        <Alert
          type="error"
          showIcon
          closable
          onClose={() => setActionError(null)}
          style={{ marginBottom: 16 }}
          title={actionError}
        />
      )}

      {isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      ) : isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load chart of accounts"
          description={parseApiError(error).message}
          action={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={isFetching}
              onClick={() => {
                void refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Card
          style={{ borderColor: token.colorBorderSecondary }}
          styles={{ body: { padding: 0 } }}
        >
          <Table<AccountTreeNode>
            rowKey="id"
            columns={columns}
            dataSource={data}
            loading={isFetching}
            pagination={false}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No accounts found' }}
            expandable={{
              expandedRowKeys,
              onExpandedRowsChange: (keys) =>
                setExpandedRowKeys(keys.map((k) => Number(k))),
            }}
          />
        </Card>
      )}

      <AccountFormDrawer
        open={drawerOpen}
        accountId={editingAccountId}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />
    </div>
  );
}
