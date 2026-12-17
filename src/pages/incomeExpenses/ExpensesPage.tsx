import { useEffect, useMemo, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Input,
  Skeleton,
  Space,
  Table,
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import { useAllCashAccounts } from '../../api/cash';
import { parseApiError } from '../../api/errors';
import { useExpenses, type Expense } from '../../api/expenses';
import type { WarningOut } from '../../api/types';
import { AccountSelect, NatureTag } from '../../components/AccountSelect';
import { formatDate, formatMoney } from '../../utils/format';
import { AdjustmentStatusTag } from '../stock/AdjustmentStatusTag';
import { CancelExpenseModal } from './CancelExpenseModal';
import { ExpenseDetailDrawer } from './ExpenseDetailDrawer';
import { ExpenseFormDrawer } from './ExpenseFormDrawer';

export function ExpensesPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [accountFilter, setAccountFilter] = useState<number | undefined>(
    undefined,
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Expense | null>(null);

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

  const { data, isPending, isError, error, refetch, isFetching } = useExpenses({
    page,
    page_size: pageSize,
    search: debouncedSearch,
  });

  const cashAccountsQuery = useAllCashAccounts();
  const cashAccountNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const account of cashAccountsQuery.data ?? []) {
      map.set(
        account.id,
        account.bank_name
          ? `${account.name} (${account.bank_name})`
          : account.name,
      );
    }
    return map;
  }, [cashAccountsQuery.data]);

  const filteredItems = useMemo(() => {
    const items = data?.items ?? [];
    const fromStr = dateRange?.[0]?.format('YYYY-MM-DD') ?? null;
    const toStr = dateRange?.[1]?.format('YYYY-MM-DD') ?? null;

    return items.filter((item) => {
      if (accountFilter !== undefined && item.account_id !== accountFilter) {
        return false;
      }
      if (fromStr && item.date < fromStr) {
        return false;
      }
      if (toStr && item.date > toStr) {
        return false;
      }
      return true;
    });
  }, [data?.items, dateRange, accountFilter]);

  const adjustedTotal = useMemo(() => {
    if (!data) {
      return 0;
    }
    const excludedCount = data.items.length - filteredItems.length;
    return Math.max(filteredItems.length, data.total - excludedCount);
  }, [data, filteredItems.length]);

  const showWarnings = (title: string, warnings?: WarningOut[]) => {
    if (!warnings || warnings.length === 0) {
      return;
    }
    notificationApi.warning({
      title,
      description: (
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {warnings.map((warning, index) => (
            <li key={`${warning.code}-${index}`}>{warning.message}</li>
          ))}
        </ul>
      ),
    });
  };

  const columns: ColumnsType<Expense> = useMemo(
    () => [
      {
        title: 'Number',
        dataIndex: 'number',
        key: 'number',
        width: 110,
      },
      {
        title: 'Date',
        dataIndex: 'date',
        key: 'date',
        width: 120,
        render: (value: string) => formatDate(value),
      },
      {
        title: 'Expense account',
        key: 'account',
        render: (_, record) =>
          `${record.account.code} - ${record.account.name}`,
      },
      {
        title: 'Nature',
        dataIndex: 'nature',
        key: 'nature',
        width: 110,
        render: (nature: Expense['nature']) => <NatureTag nature={nature} />,
      },
      {
        title: 'Payment mode',
        key: 'payment_mode',
        width: 210,
        render: (_, record) => {
          if (record.payment_mode === 'cash') {
            const accountLabel =
              record.cash_account_id !== null
                ? cashAccountNameById.get(record.cash_account_id)
                : undefined;
            return accountLabel ? `Cash/bank: ${accountLabel}` : 'Cash/bank';
          }
          if (record.party) {
            return `Payable: ${record.party.name}`;
          }
          return 'Payable to party';
        },
      },
      {
        title: 'Remarks',
        dataIndex: 'remarks',
        key: 'remarks',
        render: (value: string | null) => value || '-',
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
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (status: Expense['status']) => (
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
              onClick={(event) => {
                event.stopPropagation();
                setCancelTarget(record);
              }}
            >
              Cancel
            </Button>
          ) : null,
      },
    ],
    [cashAccountNameById],
  );

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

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
        <Space size={12} wrap>
          <Input.Search
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onSearch={(value) => {
              setSearchInput(value);
              setDebouncedSearch(value);
              setPage(1);
            }}
            placeholder="Search by number or remarks"
            allowClear
            style={{ width: 260 }}
          />
          <DatePicker.RangePicker
            value={dateRange}
            format="DD-MMM-YYYY"
            allowClear
            onChange={(nextRange) => {
              setDateRange(nextRange);
              setPage(1);
            }}
          />
          <AccountSelect
            accountType="expense"
            allowClear
            value={accountFilter}
            onChange={(nextAccountId) => {
              setAccountFilter(nextAccountId);
              setPage(1);
            }}
            placeholder="Filter by expense account"
            style={{ width: 260 }}
          />
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setFormOpen(true)}
        >
          New expense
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
          title="Unable to load expenses"
          description={parseApiError(error).message}
          action={
            <Button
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
          <Table<Expense>
            rowKey="id"
            columns={columns}
            dataSource={filteredItems}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No expenses found' }}
            onRow={(record) => ({
              onClick: () => setDetailId(record.id),
              style: { cursor: 'pointer' },
            })}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: adjustedTotal,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} expenses`,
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

      <ExpenseFormDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => {
          void messageApi.success('Expense saved');
          showWarnings('Expense saved with warnings', saved.warnings);
        }}
      />

      <ExpenseDetailDrawer
        expenseId={detailId}
        cashAccountNameById={cashAccountNameById}
        onClose={() => setDetailId(null)}
      />

      <CancelExpenseModal
        expense={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => {
          void messageApi.success('Expense cancelled');
          void refetch();
        }}
      />
    </div>
  );
}
