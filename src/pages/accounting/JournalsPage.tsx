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
import { useNavigate } from 'react-router-dom';
import { parseApiError } from '../../api/errors';
import {
  useApproveJournal,
  useJournals,
  type Journal,
} from '../../api/journals';
import { formatDate, formatMoney } from '../../utils/format';
import { JournalDetailDrawer } from './JournalDetailDrawer';
import { JournalStatusTag } from './JournalStatusTag';
import { ReverseJournalModal } from './ReverseJournalModal';

export function JournalsPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [detailId, setDetailId] = useState<number | null>(null);
  const [reverseTarget, setReverseTarget] = useState<Journal | null>(null);

  const approveMutation = useApproveJournal();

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

  const { data, isPending, isError, error, refetch, isFetching } = useJournals({
    page,
    page_size: pageSize,
    search: debouncedSearch,
  });

  const handleApprove = async (record: Journal) => {
    try {
      await approveMutation.mutateAsync(record.id);
      messageApi.success(`Journal ${record.number} approved`);
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    }
  };

  const columns: ColumnsType<Journal> = [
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
      width: 120,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Ref no.',
      dataIndex: 'ref_no',
      key: 'ref_no',
      width: 120,
      render: (value: string | null) => value || '-',
    },
    {
      title: 'Narration',
      dataIndex: 'narration',
      key: 'narration',
    },
    {
      title: 'Total debit (Rs)',
      dataIndex: 'total_debit',
      key: 'total_debit',
      align: 'right',
      width: 145,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Total credit (Rs)',
      dataIndex: 'total_credit',
      key: 'total_credit',
      align: 'right',
      width: 145,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 145,
      render: (status: Journal['status']) => (
        <JournalStatusTag status={status} />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 160,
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
                setReverseTarget(record);
              }}
            >
              Reverse
            </Button>
          )}
          {record.status === 'pending_approval' && (
            <Popconfirm
              title={`Approve journal ${record.number}?`}
              okText="Approve"
              cancelText="Cancel"
              onConfirm={(event) => {
                event?.stopPropagation();
                void handleApprove(record);
              }}
              onCancel={(event) => {
                event?.stopPropagation();
              }}
            >
              <Button
                type="link"
                size="small"
                onClick={(event) => {
                  event.stopPropagation();
                }}
              >
                Approve
              </Button>
            </Popconfirm>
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
          placeholder="Search by number, narration, or ref no."
          allowClear
          style={{ width: '100%', maxWidth: 380 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/accounting/journals/new')}
        >
          New journal voucher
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
              title="Unable to load journal vouchers"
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
          <Table<Journal>
            rowKey="id"
            columns={columns}
            dataSource={data?.items ?? []}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No journal vouchers recorded yet' }}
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
                `${range[0]}-${range[1]} of ${total} journal vouchers`,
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

      <JournalDetailDrawer
        journalId={detailId}
        onClose={() => setDetailId(null)}
      />

      <ReverseJournalModal
        journal={reverseTarget}
        onClose={() => setReverseTarget(null)}
        onReversed={() => {
          messageApi.success('Journal voucher reversed');
        }}
      />
    </div>
  );
}
