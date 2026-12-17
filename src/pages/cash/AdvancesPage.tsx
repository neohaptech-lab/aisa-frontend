import { useEffect, useMemo, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Table,
  Tag,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import { useAdvances, type Advance } from '../../api/advances';
import { useAllCashAccounts } from '../../api/cash';
import { formatDate, formatMoney } from '../../utils/format';
import { AdjustmentStatusTag } from '../stock/AdjustmentStatusTag';
import { AdvanceFormDrawer } from './AdvanceFormDrawer';
import { AdvanceRefundDrawer } from './AdvanceRefundDrawer';

function hasBalance(balance: string): boolean {
  return /[1-9]/.test(balance) && !balance.trim().startsWith('-');
}

export function AdvancesPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [formOpen, setFormOpen] = useState(false);
  const [refundTarget, setRefundTarget] = useState<Advance | null>(null);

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

  const { data, isPending, isError, error, refetch, isFetching } = useAdvances({
    page,
    page_size: pageSize,
    search: debouncedSearch,
    sort: '-date',
  });
  const accountsQuery = useAllCashAccounts();

  const accountNames = useMemo(() => {
    const map = new Map<number, string>();
    for (const account of accountsQuery.data ?? []) {
      map.set(account.id, account.name);
    }
    return map;
  }, [accountsQuery.data]);

  const columns: ColumnsType<Advance> = [
    { title: 'Number', dataIndex: 'number', key: 'number', width: 120 },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 130,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Customer',
      key: 'party',
      render: (_, record) => `${record.party.code} - ${record.party.name}`,
    },
    {
      title: 'Type',
      dataIndex: 'kind',
      key: 'kind',
      width: 110,
      render: (kind: Advance['kind']) => (
        <Tag style={{ margin: 0 }}>{kind === 'received' ? 'Received' : 'Paid'}</Tag>
      ),
    },
    {
      title: 'Account',
      dataIndex: 'cash_account_id',
      key: 'account',
      render: (id: number) => accountNames.get(id) ?? `Account ${id}`,
    },
    {
      title: 'Amount (Rs)',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      width: 140,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Adjusted (Rs)',
      dataIndex: 'adjusted',
      key: 'adjusted',
      align: 'right',
      width: 140,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Refunded (Rs)',
      dataIndex: 'refunded',
      key: 'refunded',
      align: 'right',
      width: 140,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Balance (Rs)',
      dataIndex: 'balance',
      key: 'balance',
      align: 'right',
      width: 140,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: Advance['status']) => (
        <AdjustmentStatusTag status={status} />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) =>
        record.status === 'posted' &&
        record.kind === 'received' &&
        hasBalance(record.balance) ? (
          <Button type="link" size="small" onClick={() => setRefundTarget(record)}>
            Refund
          </Button>
        ) : null,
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
          placeholder="Search by number or customer"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setFormOpen(true)}
        >
          Record advance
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
          title="Unable to load advances"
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
          <Table<Advance>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No advances found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} advances`,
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

      <AdvanceFormDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => messageApi.success('Advance saved')}
      />
      <AdvanceRefundDrawer
        advance={refundTarget}
        onClose={() => setRefundTarget(null)}
        onSaved={() => messageApi.success('Refund saved')}
      />
    </div>
  );
}
