import { useEffect, useState } from 'react';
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
import {
  ADJUSTMENT_REASON_LABELS,
  useStockAdjustments,
  type StockAdjustment,
} from '../../api/stockAdjustments';
import { formatDate, formatMoney } from '../../utils/format';
import { AdjustmentDetailDrawer } from './AdjustmentDetailDrawer';
import { AdjustmentFormDrawer } from './AdjustmentFormDrawer';
import { AdjustmentStatusTag } from './AdjustmentStatusTag';
import { CancelAdjustmentModal } from './CancelAdjustmentModal';

export function StockAdjustmentsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<StockAdjustment | null>(
    null,
  );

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
    useStockAdjustments({
      page,
      page_size: pageSize,
      search: debouncedSearch,
    });

  const columns: ColumnsType<StockAdjustment> = [
    { title: 'Number', dataIndex: 'number', key: 'number', width: 120 },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
      width: 160,
      render: (value: keyof typeof ADJUSTMENT_REASON_LABELS) =>
        ADJUSTMENT_REASON_LABELS[value] ?? value,
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      render: (value: string) => value || '-',
    },
    {
      title: 'Total increase (Rs)',
      dataIndex: 'total_increase',
      key: 'total_increase',
      align: 'right',
      width: 160,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Total decrease (Rs)',
      dataIndex: 'total_decrease',
      key: 'total_decrease',
      align: 'right',
      width: 160,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: StockAdjustment['status']) => (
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
          New adjustment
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
          title="Unable to load adjustments"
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
          <Table<StockAdjustment>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No adjustments found' }}
            onRow={(record) => ({
              onClick: () => setDetailId(record.id),
              style: { cursor: 'pointer' },
            })}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} adjustments`,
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

      <AdjustmentFormDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          void messageApi.success('Adjustment saved');
        }}
      />
      <AdjustmentDetailDrawer
        adjustmentId={detailId}
        onClose={() => setDetailId(null)}
      />
      <CancelAdjustmentModal
        adjustment={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => {
          void messageApi.success('Adjustment cancelled');
          void refetch();
        }}
      />
    </div>
  );
}
