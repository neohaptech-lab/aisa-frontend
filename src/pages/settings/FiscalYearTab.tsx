import { useMemo, useState } from 'react';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Empty,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import {
  useFiscalYears,
  type FiscalPeriod,
  type FiscalPeriodStatus,
  type FiscalYear,
  type FiscalYearStatus,
} from '../../api/fiscalYears';
import { formatDate } from '../../utils/format';
import { FiscalYearFormDrawer } from './FiscalYearFormDrawer';

function renderFiscalYearStatusTag(status: FiscalYearStatus) {
  if (status === 'open') {
    return <Tag color="success">Open</Tag>;
  }
  if (status === 'closing') {
    return <Tag color="warning">Closing</Tag>;
  }
  return <Tag color="default">Closed</Tag>;
}

const periodColumns: ColumnsType<FiscalPeriod> = [
  {
    title: 'Month',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Start date',
    dataIndex: 'start_date',
    key: 'start_date',
    width: 160,
    render: (value: string) => formatDate(value),
  },
  {
    title: 'End date',
    dataIndex: 'end_date',
    key: 'end_date',
    width: 160,
    render: (value: string) => formatDate(value),
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (status: FiscalPeriodStatus) =>
      status === 'open' ? (
        <Tag color="success">Open</Tag>
      ) : (
        <Tag color="default">Closed</Tag>
      ),
  },
];

export function FiscalYearTab() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data, isPending, isError, error, refetch, isFetching } =
    useFiscalYears({
      page: 1,
      page_size: 25,
    });

  const items = data?.items ?? [];

  const activeFiscalYear: FiscalYear | null = useMemo(() => {
    if (items.length === 0) {
      return null;
    }
    if (selectedId !== null) {
      const matched = items.find((item) => item.id === selectedId);
      if (matched) {
        return matched;
      }
    }
    return items.find((item) => item.status === 'open') ?? items[0];
  }, [items, selectedId]);

  const handleSaved = (saved: FiscalYear) => {
    setSelectedId(saved.id);
    messageApi.success('Fiscal year created');
    if (saved.warnings && saved.warnings.length > 0) {
      notificationApi.warning({
        title: 'Fiscal year created with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {saved.warnings.map((warning, index) => (
              <li key={`${warning.code}-${index}`}>{warning.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  if (isPending) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load fiscal years"
        description={parseApiError(error).message}
        action={
          <Button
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
    );
  }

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
        <Space size={12} wrap>
          {items.length > 1 && activeFiscalYear && (
            <Select
              value={activeFiscalYear.id}
              onChange={(value: number) => setSelectedId(value)}
              style={{ minWidth: 240 }}
              options={items.map((item) => ({
                value: item.id,
                label: `${item.name} (${item.status === 'open' ? 'Current' : item.status})`,
              }))}
            />
          )}
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setDrawerOpen(true)}
        >
          New fiscal year
        </Button>
      </div>

      {!activeFiscalYear ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Empty description="No fiscal year found" />
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card style={{ borderColor: token.colorBorderSecondary }}>
            <Descriptions column={{ xs: 1, sm: 2, md: 4 }} size="small">
              <Descriptions.Item label="Fiscal year">
                <Typography.Text strong>
                  {activeFiscalYear.name}
                </Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="Start date">
                {formatDate(activeFiscalYear.start_date)}
              </Descriptions.Item>
              <Descriptions.Item label="End date">
                {formatDate(activeFiscalYear.end_date)}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                {renderFiscalYearStatusTag(activeFiscalYear.status)}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card
            title="Monthly periods"
            style={{ borderColor: token.colorBorderSecondary }}
            styles={{ body: { padding: 0 } }}
          >
            <Table<FiscalPeriod>
              rowKey="id"
              columns={periodColumns}
              dataSource={activeFiscalYear.periods ?? []}
              loading={isFetching}
              pagination={false}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: 'No monthly periods found' }}
            />
          </Card>
        </div>
      )}

      <FiscalYearFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
