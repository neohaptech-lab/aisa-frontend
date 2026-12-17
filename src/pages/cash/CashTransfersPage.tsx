import { useEffect, useMemo, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Table,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import { useAllCashAccounts } from '../../api/cash';
import { useCashTransfers, type CashTransfer } from '../../api/cashTransfers';
import { formatDate, formatMoney } from '../../utils/format';
import { AdjustmentStatusTag } from '../stock/AdjustmentStatusTag';
import { CancelTransferModal } from './CancelTransferModal';
import { TransferFormDrawer } from './TransferFormDrawer';

export function CashTransfersPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [formOpen, setFormOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<CashTransfer | null>(null);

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
    useCashTransfers({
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

  const accountName = (id: number) => accountNames.get(id) ?? `Account ${id}`;

  const columns: ColumnsType<CashTransfer> = [
    { title: 'Number', dataIndex: 'number', key: 'number', width: 120 },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 130,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'From account',
      dataIndex: 'from_cash_account_id',
      key: 'from',
      render: (id: number) => accountName(id),
    },
    {
      title: 'To account',
      dataIndex: 'to_cash_account_id',
      key: 'to',
      render: (id: number) => accountName(id),
    },
    {
      title: 'Amount (Rs)',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      width: 150,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      render: (value: string | null) => value ?? '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: CashTransfer['status']) => (
        <AdjustmentStatusTag status={status} />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) =>
        record.status === 'posted' ? (
          <Button
            type="link"
            size="small"
            danger
            onClick={() => setCancelTarget(record)}
          >
            Cancel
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
          placeholder="Search by number"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setFormOpen(true)}
        >
          New transfer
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
          title="Unable to load transfers"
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
          <Table<CashTransfer>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No transfers found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} transfers`,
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

      <TransferFormDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => messageApi.success('Transfer saved')}
      />
      <CancelTransferModal
        transfer={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => messageApi.success('Transfer cancelled')}
      />
    </div>
  );
}
