import { useEffect, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Input,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import { parseApiError } from '../../api/errors';
import { useAllPartners } from '../../api/partners';
import {
  PARTNER_TX_TYPE_LABELS,
  usePartnerTransactions,
  type PartnerTransaction,
  type PartnerTransactionStatus,
  type PartnerTransactionType,
} from '../../api/partnerTransactions';
import { formatDate, formatMoney } from '../../utils/format';
import { CancelPartnerTransactionModal } from './CancelPartnerTransactionModal';
import { TransactionFormDrawer, TYPE_OPTIONS } from './TransactionFormDrawer';
import { useDebouncedValue } from './useDebouncedValue';

export function TransactionsTab() {
  const { token } = theme.useToken();
  const [messageApi, messageHolder] = message.useMessage();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput, 400);
  const [partnerId, setPartnerId] = useState<number | undefined>();
  const [type, setType] = useState<PartnerTransactionType | undefined>();
  const [status, setStatus] = useState<PartnerTransactionStatus | undefined>();
  const [range, setRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<PartnerTransaction | null>(
    null,
  );

  const partners = useAllPartners();

  useEffect(() => {
    setPage(1);
  }, [search]);

  const from = range?.[0]?.format('YYYY-MM-DD');
  const to = range?.[1]?.format('YYYY-MM-DD');

  const { data, isPending, isError, error, refetch, isFetching } =
    usePartnerTransactions({
      page,
      page_size: pageSize,
      search,
      partner_id: partnerId,
      type,
      status,
      from,
      to,
    });

  const resetPage = () => setPage(1);

  const columns: ColumnsType<PartnerTransaction> = [
    { title: 'Number', dataIndex: 'number', key: 'number', width: 130 },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Partner',
      key: 'partner',
      render: (_, r) => r.partner.name,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 160,
      render: (value: PartnerTransactionType) => PARTNER_TX_TYPE_LABELS[value],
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
      title: 'Cash account',
      key: 'cash_account',
      render: (_, r) => r.cash_account.name,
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
      width: 120,
      render: (value: PartnerTransactionStatus) =>
        value === 'posted' ? (
          <Tag color="success">Posted</Tag>
        ) : (
          <Tag color="default">Cancelled</Tag>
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
      {messageHolder}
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
        <Space wrap size={12}>
          <Input.Search
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onSearch={(value) => {
              setSearchInput(value);
              resetPage();
            }}
            placeholder="Search by number or remarks"
            allowClear
            style={{ width: 260 }}
          />
          <Select<number>
            value={partnerId}
            onChange={(value) => {
              setPartnerId(value);
              resetPage();
            }}
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Partner"
            loading={partners.isPending}
            style={{ width: 180 }}
            options={(partners.data ?? []).map((p) => ({
              value: p.id,
              label: p.name,
            }))}
          />
          <Select<PartnerTransactionType>
            value={type}
            onChange={(value) => {
              setType(value);
              resetPage();
            }}
            allowClear
            placeholder="Type"
            style={{ width: 170 }}
            options={TYPE_OPTIONS}
          />
          <Select<PartnerTransactionStatus>
            value={status}
            onChange={(value) => {
              setStatus(value);
              resetPage();
            }}
            allowClear
            placeholder="Status"
            style={{ width: 140 }}
            options={[
              { value: 'posted', label: 'Posted' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
          />
          <DatePicker.RangePicker
            format="DD-MMM-YYYY"
            value={range}
            onChange={(value) => {
              setRange(value);
              resetPage();
            }}
          />
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setDrawerOpen(true)}
        >
          New transaction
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
          title="Unable to load transactions"
          description={parseApiError(error).message}
          action={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={isFetching}
              onClick={() => void refetch()}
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
          <Table<PartnerTransaction>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No transactions found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, r) =>
                `${r[0]}-${r[1]} of ${total} transactions`,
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

      <TransactionFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={() => messageApi.success('Transaction saved')}
      />
      <CancelPartnerTransactionModal
        transaction={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => messageApi.success('Transaction cancelled')}
      />
    </div>
  );
}
