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
import { useReceipts, type Receipt } from '../../api/receipts';
import { formatDate, formatMoney } from '../../utils/format';
import { CancelReceiptModal } from './CancelReceiptModal';
import { CashDocStatusTag } from './CashDocStatusTag';
import { ReceiptDetailDrawer } from './ReceiptDetailDrawer';
import { ReceiptFormDrawer } from './ReceiptFormDrawer';

export function ReceiptsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Receipt | null>(null);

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

  const { data, isPending, isError, error, refetch, isFetching } = useReceipts({
    page,
    page_size: pageSize,
    search: debouncedSearch,
    sort: '-date',
  });

  const columns: ColumnsType<Receipt> = [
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
      title: 'Customer',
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
      dataIndex: 'discount_allowed',
      key: 'discount_allowed',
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
      render: (status: Receipt['status']) => <CashDocStatusTag status={status} />,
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
          placeholder="Search by number or customer"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setFormOpen(true)}
        >
          New receipt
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
              title="Unable to load receipts"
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
          <Table<Receipt>
            rowKey="id"
            columns={columns}
            dataSource={data?.items ?? []}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No receipts recorded yet' }}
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
                `${range[0]}-${range[1]} of ${total} receipts`,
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

      <ReceiptFormDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          messageApi.success('Receipt saved');
        }}
      />

      <ReceiptDetailDrawer
        receiptId={detailId}
        onClose={() => setDetailId(null)}
      />

      <CancelReceiptModal
        receipt={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => {
          messageApi.success('Receipt cancelled');
        }}
      />
    </div>
  );
}
