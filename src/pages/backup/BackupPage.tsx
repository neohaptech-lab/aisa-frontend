import { useEffect, useState } from 'react';
import {
  CloudUploadOutlined,
  HistoryOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useBackups, type BackupRecord } from '../../api/backups';
import { parseApiError } from '../../api/errors';
import { formatDate } from '../../utils/format';
import { CreateBackupModal } from './CreateBackupModal';
import { RestoreBackupModal } from './RestoreBackupModal';

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '-';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function renderStatusTag(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === 'ok' || normalized === 'restored') {
    return <Tag color="success">{status.toUpperCase()}</Tag>;
  }
  if (normalized === 'failed' || normalized === 'error') {
    return <Tag color="error">{status}</Tag>;
  }
  return <Tag color="default">{status}</Tag>;
}

export function BackupPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [createOpen, setCreateOpen] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<BackupRecord | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const backupsQuery = useBackups({
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const columns: ColumnsType<BackupRecord> = [
    {
      title: 'File name',
      dataIndex: 'file_name',
      key: 'file_name',
    },
    {
      title: 'Kind',
      dataIndex: 'kind',
      key: 'kind',
      width: 110,
      render: (kind: string) => (
        <Tag style={{ margin: 0 }}>
          {kind ? `${kind.charAt(0).toUpperCase()}${kind.slice(1)}` : '-'}
        </Tag>
      ),
    },
    {
      title: 'Size',
      dataIndex: 'size_bytes',
      key: 'size_bytes',
      align: 'right',
      width: 120,
      render: (size: number) => formatFileSize(size),
    },
    {
      title: 'Created at',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 190,
      render: (value: string) => formatDate(value, { withTime: true }),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => renderStatusTag(status),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Button
          size="small"
          icon={<HistoryOutlined />}
          onClick={() => setRestoreTarget(record)}
        >
          Restore
        </Button>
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
          gap: 16,
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        <Typography.Title
          level={2}
          style={{ fontSize: 20, fontWeight: 600, margin: 0 }}
        >
          Backup & restore
        </Typography.Title>

        <Button
          type="primary"
          icon={<CloudUploadOutlined />}
          onClick={() => setCreateOpen(true)}
        >
          Create backup
        </Button>
      </div>

      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Space size={12} style={{ marginBottom: 16, width: '100%' }}>
          <Input
            allowClear
            placeholder="Search backup file name"
            style={{ width: 280 }}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </Space>

        {backupsQuery.isPending ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : backupsQuery.isError || !backupsQuery.data ? (
          <Alert
            type="error"
            showIcon
            title="Unable to load backups"
            description={parseApiError(backupsQuery.error).message}
            action={
              <Button
                icon={<ReloadOutlined />}
                loading={backupsQuery.isFetching}
                onClick={() => {
                  void backupsQuery.refetch();
                }}
              >
                Retry
              </Button>
            }
          />
        ) : (
          <Table<BackupRecord>
            rowKey="id"
            columns={columns}
            dataSource={backupsQuery.data.items}
            loading={backupsQuery.isFetching}
            pagination={{
              current: backupsQuery.data.page,
              pageSize: backupsQuery.data.page_size,
              total: backupsQuery.data.total,
              showSizeChanger: true,
              onChange: (nextPage, nextPageSize) => {
                setPage(nextPage);
                setPageSize(nextPageSize);
              },
            }}
            locale={{ emptyText: 'No backups found.' }}
          />
        )}
      </Card>

      <CreateBackupModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => {
          messageApi.success(`Backup created: ${created.file_name}`);
        }}
      />

      <RestoreBackupModal
        backup={restoreTarget}
        onClose={() => setRestoreTarget(null)}
        onRestored={(restored) => {
          messageApi.success(`Backup restored: ${restored.file_name}`);
        }}
      />
    </div>
  );
}
