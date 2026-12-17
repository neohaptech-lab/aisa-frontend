import { useEffect, useMemo, useState } from 'react';
import { EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Space,
  Table,
  Tag,
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAllCashAccounts } from '../../api/cash';
import {
  useDonations,
  type Donation,
  type DonationStatus,
} from '../../api/donations';
import { parseApiError } from '../../api/errors';
import { formatDate, formatMoney } from '../../utils/format';
import { useDebouncedValue } from '../partners/useDebouncedValue';
import { CancelDonationModal } from './CancelDonationModal';
import { DonationDetailDrawer } from './DonationDetailDrawer';
import { DonationFormDrawer } from './DonationFormDrawer';

function formatSource(source: string): string {
  const cleaned = source.replace(/_/g, ' ').trim();
  if (!cleaned) {
    return '-';
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function DonationsTab() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailDonationId, setDetailDonationId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Donation | null>(null);

  const allCashAccounts = useAllCashAccounts();
  const cashAccountNames = useMemo(() => {
    const map = new Map<number, string>();
    for (const acc of allCashAccounts.data ?? []) {
      map.set(
        acc.id,
        acc.bank_name ? `${acc.name} (${acc.bank_name})` : acc.name,
      );
    }
    return map;
  }, [allCashAccounts.data]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isPending, isError, error, refetch, isFetching } = useDonations(
    {
      page,
      page_size: pageSize,
      search: debouncedSearch,
    },
  );

  const handleSaved = (saved: Donation) => {
    messageApi.success('Donation saved');
    if (saved.warnings && saved.warnings.length > 0) {
      notificationApi.warning({
        title: 'Donation saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {saved.warnings.map((w, idx) => (
              <li key={`${w.code}-${idx}`}>{w.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const columns: ColumnsType<Donation> = useMemo(
    () => [
      {
        title: 'Number',
        dataIndex: 'number',
        key: 'number',
        width: 130,
      },
      {
        title: 'Date',
        dataIndex: 'date',
        key: 'date',
        width: 130,
        render: (value: string) => formatDate(value),
      },
      {
        title: 'Recipient or purpose',
        dataIndex: 'recipient',
        key: 'recipient',
        render: (value: string | null) => value ?? '-',
      },
      {
        title: 'Cash or bank account',
        key: 'cash_account',
        width: 200,
        render: (_, record) =>
          record.cash_account?.name ??
          cashAccountNames.get(record.cash_account_id) ??
          '-',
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
        title: 'Source',
        dataIndex: 'source',
        key: 'source',
        width: 120,
        render: (value: string) => formatSource(value),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (value: DonationStatus) =>
          value === 'posted' ? (
            <Tag color="success">Posted</Tag>
          ) : (
            <Tag color="default">Cancelled</Tag>
          ),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 150,
        render: (_, record) => (
          <Space size={4}>
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => setDetailDonationId(record.id)}
            >
              View
            </Button>
            {record.status === 'posted' && (
              <Button
                type="link"
                size="small"
                danger
                onClick={() => setCancelTarget(record)}
              >
                Cancel
              </Button>
            )}
          </Space>
        ),
      },
    ],
    [cashAccountNames],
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
        <Input.Search
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onSearch={(value) => {
            setSearchInput(value);
            setPage(1);
          }}
          placeholder="Search by number or recipient"
          allowClear
          style={{ width: '100%', maxWidth: 320 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setDrawerOpen(true)}
        >
          New donation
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
          title="Unable to load donations"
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
          <Table<Donation>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No donations found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} donations`,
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

      <DonationFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={handleSaved}
      />

      <DonationDetailDrawer
        donationId={detailDonationId}
        cashAccountNames={cashAccountNames}
        onClose={() => setDetailDonationId(null)}
      />

      <CancelDonationModal
        donation={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => messageApi.success('Donation cancelled')}
      />
    </div>
  );
}
