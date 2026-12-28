import { useEffect, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Space,
  Table,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import { usePayments, type Payment } from '../../api/payments';
import { formatDate, formatMoney } from '../../utils/format';
import { CancelPaymentModal } from './CancelPaymentModal';
import { CashDocStatusTag } from './CashDocStatusTag';
import { PaymentDetailDrawer } from './PaymentDetailDrawer';
import { PaymentFormDrawer } from './PaymentFormDrawer';

export function PaymentsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Payment | null>(null);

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

  const { data, isPending, isError, error, refetch, isFetching } = usePayments({
    page,
    page_size: pageSize,
    search: debouncedSearch,
    sort: '-date',
  });

  const columns: ColumnsType<Payment> = [
    {
      title: 'Number',
      dataIndex: 'number',
      key: 'number',
      width: 120,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Supplier',
      key: 'party',
      render: (_, record) => `${record.party.code} - ${record.party.name}`,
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
      title: 'Discount (Rs)',
      dataIndex: 'discount_received',
      key: 'discount_received',
      align: 'right',
      width: 130,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Advance (Rs)',
      dataIndex: 'excess_to_advance',
      key: 'excess_to_advance',
      align: 'right',
      width: 130,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: Payment['status']) => <CashDocStatusTag status={status} />,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Button
            type="link"
            size="small"
            onClick={(event) => {
              event.stopPropagation();
              setDetailId(record.id);
            }}
          >
            View
          </Button>
          {record.status === 'posted' && (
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
          )}
        </Space>
      ),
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
          placeholder="Search by number or supplier"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setFormOpen(true)}
        >
          New payment
        </Button>
      </div>

      <Card
        styles={{ body: { padding: 0 } }}
        style={{ borderRadius: token.borderRadiusLG }}
      >
        {isPending ? (
          <div style={{ padding: 24 }}>
            <Skeleton active paragraph={{ rows: 6 }} />
          </div>
        ) : isError ? (
          <div style={{ padding: 24 }}>
            <Alert
              type="error"
              showIcon
              title="Unable to load payments"
              description={parseApiError(error).message}
              action={
                <Button
                  size="small"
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
          </div>
        ) : (
          <Table<Payment>
            rowKey="id"
            columns={columns}
            dataSource={data?.items ?? []}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No payments recorded yet' }}
            onRow={(record) => ({
              onClick: () => setDetailId(record.id),
              style: { cursor: 'pointer' },
            })}
            pagination={{
              current: data?.page ?? page,
              pageSize: data?.page_size ?? pageSize,
              total: data?.total ?? 0,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} payments`,
              onChange: (nextPage, nextPageSize) => {
                if (nextPageSize !== pageSize) {
                  setPageSize(nextPageSize);
                  setPage(1);
                } else {
                  setPage(nextPage);
                }
              },
            }}
          />
        )}
      </Card>

      <PaymentFormDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          messageApi.success('Payment saved');
        }}
      />

      <PaymentDetailDrawer
        paymentId={detailId}
        onClose={() => setDetailId(null)}
      />

      <CancelPaymentModal
        payment={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => {
          messageApi.success('Payment cancelled');
        }}
      />
    </div>
  );
}
