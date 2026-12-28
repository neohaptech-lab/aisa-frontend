import { useEffect, useState } from 'react';
import { EyeOutlined, ReloadOutlined } from '@ant-design/icons';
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
  Typography,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import { useAuditLogs, type AuditLogEntry } from '../../api/auditLogs';
import { parseApiError } from '../../api/errors';
import { useUsers } from '../../api/users';
import { formatDate } from '../../utils/format';
import { AuditDetailDrawer } from './AuditDetailDrawer';

function formatAuditSummary(entry: AuditLogEntry): string {
  if (entry.summary) {
    return entry.summary;
  }
  const newKeys = entry.new_values ? Object.keys(entry.new_values) : [];
  const oldKeys = entry.old_values ? Object.keys(entry.old_values) : [];
  const keys = Array.from(new Set([...oldKeys, ...newKeys]));
  if (keys.length === 0) {
    return '-';
  }
  return `Fields: ${keys.join(', ')}`;
}

export function AuditPage() {
  const { token } = theme.useToken();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [userId, setUserId] = useState<number | undefined>(undefined);
  const [moduleInput, setModuleInput] = useState('');
  const [debouncedModule, setDebouncedModule] = useState('');
  const [recordRefInput, setRecordRefInput] = useState('');
  const [debouncedRecordRef, setDebouncedRecordRef] = useState('');
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedModule(moduleInput);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [moduleInput]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedRecordRef(recordRefInput);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [recordRefInput]);

  const usersQuery = useUsers({ page: 1, page_size: 100 });
  const users = usersQuery.data?.items ?? [];

  const fromDate = dateRange?.[0]?.format('YYYY-MM-DD');
  const toDate = dateRange?.[1]?.format('YYYY-MM-DD');

  const auditQuery = useAuditLogs({
    page,
    page_size: pageSize,
    user_id: userId,
    module: debouncedModule || undefined,
    record_ref: debouncedRecordRef || undefined,
    from: fromDate,
    to: toDate,
  });

  const columns: ColumnsType<AuditLogEntry> = [
    {
      title: 'Timestamp',
      dataIndex: 'occurred_at',
      key: 'occurred_at',
      width: 190,
      render: (value: string) => formatDate(value, { withTime: true }),
    },
    {
      title: 'User',
      key: 'username',
      width: 140,
      render: (_, record) =>
        record.username ??
        (record.user_id !== undefined && record.user_id !== null
          ? `User #${record.user_id}`
          : '-'),
    },
    {
      title: 'Module',
      dataIndex: 'module',
      key: 'module',
      width: 130,
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      width: 120,
      render: (action: string) => <Tag style={{ margin: 0 }}>{action}</Tag>,
    },
    {
      title: 'Record ref',
      dataIndex: 'record_ref',
      key: 'record_ref',
      width: 150,
      render: (value: string | null | undefined) => value ?? '-',
    },
    {
      title: 'Summary',
      key: 'summary',
      render: (_, record) => formatAuditSummary(record),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => setSelectedEntry(record)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
      >
        Audit trail
      </Typography.Title>

      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Space
          size={12}
          wrap
          style={{ marginBottom: 16, width: '100%' }}
        >
          <DatePicker.RangePicker
            format="DD-MMM-YYYY"
            value={dateRange}
            onChange={(values) => {
              setDateRange(values);
              setPage(1);
            }}
            allowEmpty={[true, true]}
          />

          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="All users"
            style={{ width: 200 }}
            value={userId}
            loading={usersQuery.isPending}
            options={users.map((u) => ({
              value: u.id,
              label: `${u.full_name} (${u.username})`,
            }))}
            onChange={(value) => {
              setUserId(value);
              setPage(1);
            }}
          />

          <Input
            allowClear
            placeholder="Filter by module"
            style={{ width: 180 }}
            value={moduleInput}
            onChange={(e) => setModuleInput(e.target.value)}
          />

          <Input
            allowClear
            placeholder="Search record ref"
            style={{ width: 200 }}
            value={recordRefInput}
            onChange={(e) => setRecordRefInput(e.target.value)}
          />
        </Space>

        {auditQuery.isPending ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : auditQuery.isError || !auditQuery.data ? (
          <Alert
            type="error"
            showIcon
            title="Unable to load audit logs"
            description={parseApiError(auditQuery.error).message}
            action={
              <Button
                icon={<ReloadOutlined />}
                loading={auditQuery.isFetching}
                onClick={() => {
                  void auditQuery.refetch();
                }}
              >
                Retry
              </Button>
            }
          />
        ) : (
          <Table<AuditLogEntry>
            rowKey="id"
            columns={columns}
            dataSource={auditQuery.data.items}
            loading={auditQuery.isFetching}
            pagination={{
              current: auditQuery.data.page,
              pageSize: auditQuery.data.page_size,
              total: auditQuery.data.total,
              showSizeChanger: true,
              onChange: (nextPage, nextPageSize) => {
                setPage(nextPage);
                setPageSize(nextPageSize);
              },
            }}
            locale={{ emptyText: 'No audit log entries match the current filters.' }}
          />
        )}
      </Card>

      <AuditDetailDrawer
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </div>
  );
}
