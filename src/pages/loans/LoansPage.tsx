import { useEffect, useMemo, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Space,
  Table,
  Tabs,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCurrentUser } from '../../api/auth';
import { parseApiError } from '../../api/errors';
import {
  useLoans,
  type Loan,
  type LoanDirection,
} from '../../api/loans';
import type { WarningOut } from '../../api/types';
import { formatDate, formatMoney } from '../../utils/format';
import { isPositiveMoney } from '../../utils/moneyValidation';
import { CancelLoanModal } from './CancelLoanModal';
import { LoanDetailDrawer } from './LoanDetailDrawer';
import { LoanFormDrawer } from './LoanFormDrawer';
import { LoanRepaymentDrawer } from './LoanRepaymentDrawer';
import { LoanStatusTags, isLoanOverdue } from './LoanStatusTag';
import { WriteOffLoanModal } from './WriteOffLoanModal';

const LOAN_TABS: { key: LoanDirection; label: string }[] = [
  { key: 'given', label: 'Loans given' },
  { key: 'taken', label: 'Loans taken' },
];

export function LoansPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const { data: currentUser } = useCurrentUser();
  const isAdmin = currentUser?.role === 'administrator';

  const [direction, setDirection] = useState<LoanDirection>('given');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [repaymentTarget, setRepaymentTarget] = useState<Loan | null>(null);
  const [writeOffTarget, setWriteOffTarget] = useState<Loan | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Loan | null>(null);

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

  const { data, isPending, isError, error, refetch, isFetching } = useLoans({
    page,
    page_size: pageSize,
    search: debouncedSearch,
  });

  const filteredItems = useMemo(
    () => (data?.items ?? []).filter((loan) => loan.direction === direction),
    [data?.items, direction],
  );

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

  const columns: ColumnsType<Loan> = useMemo(
    () => [
      {
        title: 'Number',
        dataIndex: 'number',
        key: 'number',
        width: 110,
      },
      {
        title: 'Person',
        key: 'party',
        render: (_, record) => `${record.party.code} - ${record.party.name}`,
      },
      {
        title: 'Date',
        dataIndex: 'date',
        key: 'date',
        width: 120,
        render: (value: string) => formatDate(value),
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
        title: direction === 'given' ? 'Recovered (Rs)' : 'Repaid (Rs)',
        dataIndex: 'repaid',
        key: 'repaid',
        align: 'right',
        width: 140,
        render: (value: string) => formatMoney(value),
      },
      {
        title: 'Outstanding (Rs)',
        dataIndex: 'outstanding',
        key: 'outstanding',
        align: 'right',
        width: 140,
        render: (value: string) => formatMoney(value),
      },
      {
        title: 'Expected repayment date',
        dataIndex: 'expected_repayment_date',
        key: 'expected_repayment_date',
        width: 180,
        render: (value: string | null) => formatDate(value),
      },
      {
        title: 'Status',
        key: 'status',
        width: 180,
        render: (_, record) => <LoanStatusTags loan={record} />,
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 260,
        render: (_, record) => {
          if (record.status !== 'posted') {
            return null;
          }
          const hasOutstanding = isPositiveMoney(record.outstanding);
          return (
            <Space size={4} wrap>
              {hasOutstanding && (
                <Button
                  type="link"
                  size="small"
                  onClick={(event) => {
                    event.stopPropagation();
                    setRepaymentTarget(record);
                  }}
                >
                  {record.direction === 'given'
                    ? 'Record recovery'
                    : 'Record repayment'}
                </Button>
              )}
              {hasOutstanding && record.direction === 'given' && isAdmin && (
                <Button
                  type="link"
                  size="small"
                  danger
                  onClick={(event) => {
                    event.stopPropagation();
                    setWriteOffTarget(record);
                  }}
                >
                  Write off
                </Button>
              )}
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
            </Space>
          );
        },
      },
    ],
    [direction, isAdmin],
  );

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

      <Typography.Title
        level={2}
        style={{
          fontSize: 20,
          fontWeight: 600,
          marginTop: 0,
          marginBottom: 16,
        }}
      >
        Loans
      </Typography.Title>

      <Tabs
        activeKey={direction}
        items={LOAN_TABS}
        onChange={(nextKey) => {
          setDirection(nextKey as LoanDirection);
          setPage(1);
        }}
        style={{ marginBottom: 16 }}
      />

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
          onChange={(event) => setSearchInput(event.target.value)}
          onSearch={(value) => {
            setSearchInput(value);
            setDebouncedSearch(value);
            setPage(1);
          }}
          placeholder="Search by person, code or number"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setFormOpen(true)}
        >
          New loan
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
          title="Unable to load loans"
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
          <Table<Loan>
            rowKey="id"
            columns={columns}
            dataSource={filteredItems}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText:
                direction === 'given'
                  ? 'No loans given found'
                  : 'No loans taken found',
            }}
            onRow={(record) => ({
              onClick: () => setDetailId(record.id),
              style: {
                cursor: 'pointer',
                ...(isLoanOverdue(record)
                  ? { backgroundColor: token.colorErrorBg }
                  : {}),
              },
            })}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: adjustedTotal,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} loans`,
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

      <LoanFormDrawer
        open={formOpen}
        direction={direction}
        onClose={() => setFormOpen(false)}
        onSaved={(savedLoan) => {
          void messageApi.success('Loan saved');
          showWarnings('Loan saved with warnings', savedLoan.warnings);
        }}
      />

      <LoanDetailDrawer
        loanId={detailId}
        onClose={() => setDetailId(null)}
      />

      <LoanRepaymentDrawer
        loan={repaymentTarget}
        onClose={() => setRepaymentTarget(null)}
        onSaved={(savedRepayment) => {
          void messageApi.success(
            repaymentTarget?.direction === 'given'
              ? 'Recovery recorded'
              : 'Repayment recorded',
          );
          showWarnings(
            'Saved with warnings',
            savedRepayment.warnings,
          );
        }}
      />

      <WriteOffLoanModal
        loan={writeOffTarget}
        onClose={() => setWriteOffTarget(null)}
        onWrittenOff={(savedLoan) => {
          void messageApi.success('Loan written off');
          showWarnings('Loan written off with warnings', savedLoan.warnings);
        }}
      />

      <CancelLoanModal
        loan={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => {
          void messageApi.success('Loan cancelled');
          void refetch();
        }}
      />
    </div>
  );
}
