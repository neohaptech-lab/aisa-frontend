import { useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Skeleton, Table, message, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  useAllPartners,
  useRatioHistory,
  type RatioHistoryEntry,
} from '../../api/partners';
import { parseApiError } from '../../api/errors';
import { formatDate } from '../../utils/format';
import { RatioFormDrawer } from './RatioFormDrawer';

export function RatiosTab() {
  const { token } = theme.useToken();
  const [messageApi, messageHolder] = message.useMessage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const history = useRatioHistory();
  const partners = useAllPartners();

  const names = new Map((partners.data ?? []).map((p) => [p.id, p.name]));

  const columns: ColumnsType<RatioHistoryEntry> = [
    {
      title: 'Effective date',
      dataIndex: 'effective_date',
      key: 'effective_date',
      width: 160,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Shares',
      key: 'shares',
      render: (_, record) =>
        record.shares
          .map(
            (s) =>
              `${names.get(s.partner_id) ?? `Partner ${s.partner_id}`}: ${s.share_percent}%`,
          )
          .join(' | '),
    },
  ];

  return (
    <div>
      {messageHolder}
      <div
        style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}
      >
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setDrawerOpen(true)}
        >
          Change ratios
        </Button>
      </div>

      {history.isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      ) : history.isError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load sharing ratios"
          description={parseApiError(history.error).message}
          action={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={history.isFetching}
              onClick={() => void history.refetch()}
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
          <Table<RatioHistoryEntry>
            rowKey="effective_date"
            columns={columns}
            dataSource={history.data}
            loading={history.isFetching || partners.isPending}
            pagination={false}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No sharing ratio history yet' }}
          />
        </Card>
      )}

      <RatioFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={() => messageApi.success('Sharing ratios changed')}
      />
    </div>
  );
}
