import { useEffect, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Popconfirm,
  Skeleton,
  Space,
  Table,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import {
  useConfirmStockCount,
  useStockCounts,
  type StockCount,
} from '../../api/stockCounts';
import { formatDate } from '../../utils/format';
import { StockCountDetailDrawer } from './StockCountDetailDrawer';
import { StockCountFormDrawer } from './StockCountFormDrawer';
import { StockCountStatusTag } from './StockCountStatusTag';

export function StockCountsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const confirmMutation = useConfirmStockCount();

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
    useStockCounts({ page, page_size: pageSize, search: debouncedSearch });

  const handleConfirm = async (id: number) => {
    setConfirmingId(id);
    try {
      await confirmMutation.mutateAsync(id);
      void messageApi.success('Count confirmed');
      await refetch();
    } catch (err) {
      void messageApi.error(parseApiError(err).message);
    } finally {
      setConfirmingId(null);
    }
  };

  const columns: ColumnsType<StockCount> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 140,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: StockCount['status']) => (
        <StockCountStatusTag status={status} />
      ),
    },
    {
      title: 'Lines',
      key: 'lines',
      align: 'right',
      width: 100,
      render: (_, record) => record.lines.length,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_, record) =>
        record.status === 'counting' ? (
          <Space size={4} onClick={(event) => event.stopPropagation()}>
            <Button
              type="link"
              size="small"
              onClick={() => {
                setEditingId(record.id);
                setFormOpen(true);
              }}
            >
              Edit
            </Button>
            <Popconfirm
              title="Confirm this count? Adjustments will be created for the differences."
              okText="Confirm count"
              cancelText="Cancel"
              okButtonProps={{
                loading: confirmingId === record.id,
              }}
              onConfirm={() => {
                void handleConfirm(record.id);
              }}
            >
              <Button
                type="link"
                size="small"
                loading={confirmingId === record.id}
              >
                Confirm count
              </Button>
            </Popconfirm>
          </Space>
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
          placeholder="Search counts"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingId(null);
            setFormOpen(true);
          }}
        >
          New count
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
          title="Unable to load stock counts"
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
          <Table<StockCount>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No stock counts found' }}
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
                `${range[0]}-${range[1]} of ${total} counts`,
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

      <StockCountFormDrawer
        open={formOpen}
        countId={editingId}
        onClose={() => {
          setFormOpen(false);
          setEditingId(null);
        }}
        onSaved={() => {
          void messageApi.success('Count saved');
        }}
      />
      <StockCountDetailDrawer
        countId={detailId}
        onClose={() => setDetailId(null)}
      />
    </div>
  );
}
