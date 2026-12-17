import { useEffect, useState } from 'react';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Popconfirm,
  Skeleton,
  Space,
  Table,
  Tag,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import {
  CASH_KIND_LABELS,
  useActivateCashAccount,
  useCashAccountList,
  useDeactivateCashAccount,
  type CashAccount,
} from '../../api/cash';
import { formatMoney } from '../../utils/format';
import { CashAccountFormDrawer } from './CashAccountFormDrawer';

export function CashAccountsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const activateMutation = useActivateCashAccount();
  const deactivateMutation = useDeactivateCashAccount();

  useEffect(() => {
    if (searchInput === debouncedSearch) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput, debouncedSearch]);

  const { data, isPending, isError, error, refetch, isFetching } =
    useCashAccountList({ page, page_size: pageSize, search: debouncedSearch });

  const toggle = async (account: CashAccount) => {
    setTogglingId(account.id);
    try {
      if (account.is_active) {
        await deactivateMutation.mutateAsync(account.id);
        messageApi.success('Account deactivated');
      } else {
        await activateMutation.mutateAsync(account.id);
        messageApi.success('Account activated');
      }
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingId(null);
    }
  };

  const columns: ColumnsType<CashAccount> = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    {
      title: 'Type',
      dataIndex: 'kind',
      key: 'kind',
      width: 110,
      render: (kind: CashAccount['kind']) => CASH_KIND_LABELS[kind],
    },
    {
      title: 'Ledger account',
      key: 'account',
      width: 220,
      render: (_, record) => `${record.account.code} - ${record.account.name}`,
    },
    {
      title: 'Balance (Rs)',
      dataIndex: 'balance',
      key: 'balance',
      align: 'right',
      width: 160,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 110,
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
        const busy = togglingId === record.id;
        return (
          <Space size={4}>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setEditingId(record.id);
                setDrawerOpen(true);
              }}
            >
              Edit
            </Button>
            {record.is_active ? (
              <Popconfirm
                title="Deactivate this account? Its history stays, but it can no longer be used in new entries."
                okText="Deactivate"
                cancelText="Cancel"
                okButtonProps={{ danger: true }}
                onConfirm={() => {
                  void toggle(record);
                }}
              >
                <Button type="link" size="small" danger loading={busy}>
                  Deactivate
                </Button>
              </Popconfirm>
            ) : (
              <Popconfirm
                title="Activate this account?"
                okText="Activate"
                cancelText="Cancel"
                onConfirm={() => {
                  void toggle(record);
                }}
              >
                <Button type="link" size="small" loading={busy}>
                  Activate
                </Button>
              </Popconfirm>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      {messageContextHolder}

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
        <Input.Search
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onSearch={(value) => {
            setSearchInput(value);
            setDebouncedSearch(value);
            setPage(1);
          }}
          placeholder="Search by name or bank"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingId(null);
            setDrawerOpen(true);
          }}
        >
          New account
        </Button>
      </div>

      {isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load accounts"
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
          <Table<CashAccount>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No accounts found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} accounts`,
              onChange: (nextPage, nextPageSize) => {
                if (nextPageSize !== pageSize) {
                  setPage(1);
                  setPageSize(nextPageSize);
                } else {
                  setPage(nextPage);
                }
              },
            }}
          />
        </Card>
      )}

      <CashAccountFormDrawer
        open={drawerOpen}
        accountId={editingId}
        onClose={() => {
          setDrawerOpen(false);
          setEditingId(null);
        }}
        onSaved={() => messageApi.success('Account saved')}
      />
    </div>
  );
}
