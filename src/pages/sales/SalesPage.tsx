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
import { useNavigate } from 'react-router-dom';
import { parseApiError } from '../../api/errors';
import { useSales, type Sale } from '../../api/sales';
import { formatDate, formatMoney } from '../../utils/format';
import { CancelSaleModal } from './CancelSaleModal';
import { SaleDetailDrawer } from './SaleDetailDrawer';
import { SaleStatusTag } from './SaleStatusTag';

export function SalesPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [detailId, setDetailId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Sale | null>(null);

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

  const { data, isPending, isError, error, refetch, isFetching } = useSales({
    page,
    page_size: pageSize,
    search: debouncedSearch,
  });

  const columns: ColumnsType<Sale> = [
    {
      title: 'Number',
      dataIndex: 'number',
      key: 'number',
      width: 120,
    },
    {
      title: 'Ref no.',
      dataIndex: 'ref_no',
      key: 'ref_no',
      width: 120,
      render: (value: string | null) => value || '-',
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_, record) =>
        record.customer
          ? `${record.customer.code} - ${record.customer.name}`
          : 'Walk-in customer',
    },
    {
      title: 'Total (Rs)',
      dataIndex: 'net_total',
      key: 'net_total',
      align: 'right',
      width: 140,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Paid (Rs)',
      dataIndex: 'paid_amount',
      key: 'paid_amount',
      align: 'right',
      width: 130,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Balance (Rs)',
      dataIndex: 'balance_due',
      key: 'balance_due',
      align: 'right',
      width: 130,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: Sale['status']) => <SaleStatusTag status={status} />,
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
          placeholder="Search by number or ref no."
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/sales/new')}
        >
          New sale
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
              title="Unable to load sales"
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
          <Table<Sale>
            rowKey="id"
            columns={columns}
            dataSource={data?.items ?? []}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No sales recorded yet' }}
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
                `${range[0]}-${range[1]} of ${total} sales`,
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

      <SaleDetailDrawer
        saleId={detailId}
        onClose={() => setDetailId(null)}
      />

      <CancelSaleModal
        sale={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => {
          messageApi.success('Sale cancelled');
        }}
      />
    </div>
  );
}
