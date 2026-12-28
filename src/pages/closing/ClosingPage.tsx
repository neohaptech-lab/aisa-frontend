import { useMemo, useState } from 'react';
import {
  CheckCircleOutlined,
  EyeOutlined,
  LockOutlined,
  ReloadOutlined,
  UndoOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Drawer,
  Empty,
  Select,
  Skeleton,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  useClosingPeriods,
  type ClosingPartnerShare,
  type ClosingPeriod,
  type ClosingPeriodStatus,
} from '../../api/closing';
import { parseApiError } from '../../api/errors';
import { useFiscalYears, type FiscalYear } from '../../api/fiscalYears';
import { formatDate, formatMoney } from '../../utils/format';
import { AnnualClosingTab } from './AnnualClosingTab';
import { CloseMonthModal } from './CloseMonthModal';
import { ReopenMonthModal } from './ReopenMonthModal';

const partnerShareColumns: ColumnsType<ClosingPartnerShare> = [
  {
    title: 'Partner ID',
    dataIndex: 'partner_id',
    key: 'partner_id',
    width: 120,
  },
  {
    title: 'Share amount (Rs)',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    render: (value: string) => formatMoney(value),
  },
];

export function ClosingPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();

  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState<
    number | null
  >(null);
  const [activeTab, setActiveTab] = useState<string>('monthly');
  const [closingTarget, setClosingTarget] = useState<ClosingPeriod | null>(null);
  const [reopenTarget, setReopenTarget] = useState<ClosingPeriod | null>(null);
  const [summaryTarget, setSummaryTarget] = useState<ClosingPeriod | null>(null);

  const fiscalYearsQuery = useFiscalYears({ page: 1, page_size: 25 });
  const fiscalYears = fiscalYearsQuery.data?.items ?? [];

  const activeFiscalYear: FiscalYear | null = useMemo(() => {
    if (fiscalYears.length === 0) {
      return null;
    }
    if (selectedFiscalYearId !== null) {
      const match = fiscalYears.find((fy) => fy.id === selectedFiscalYearId);
      if (match) {
        return match;
      }
    }
    return fiscalYears.find((fy) => fy.status === 'open') ?? fiscalYears[0];
  }, [fiscalYears, selectedFiscalYearId]);

  const periodsQuery = useClosingPeriods(
    activeFiscalYear?.id ?? null,
    activeFiscalYear !== null,
  );

  const periodColumns: ColumnsType<ClosingPeriod> = [
    {
      title: 'Month',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Start date',
      dataIndex: 'start_date',
      key: 'start_date',
      width: 140,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'End date',
      dataIndex: 'end_date',
      key: 'end_date',
      width: 140,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: ClosingPeriodStatus) =>
        status === 'open' ? (
          <Tag color="success">Open</Tag>
        ) : (
          <Tag color="default">Closed</Tag>
        ),
    },
    {
      title: 'Closed at',
      dataIndex: 'closed_at',
      key: 'closed_at',
      width: 190,
      render: (value: string | null | undefined) =>
        value ? formatDate(value, { withTime: true }) : '-',
    },
    {
      title: 'Closed by',
      dataIndex: ['closed_by', 'full_name'],
      key: 'closed_by',
      width: 150,
      render: (value: string | undefined) => value ?? '-',
    },
    {
      title: 'Net profit (Rs)',
      dataIndex: ['summary', 'net_profit'],
      key: 'net_profit',
      align: 'right',
      width: 150,
      render: (value: string | undefined) =>
        value !== undefined ? formatMoney(value) : '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 220,
      render: (_, record) => (
        <Space size={8}>
          {record.status === 'open' ? (
            <Button
              size="small"
              type="primary"
              icon={<LockOutlined />}
              onClick={() => setClosingTarget(record)}
            >
              Close month
            </Button>
          ) : (
            <Button
              size="small"
              icon={<UndoOutlined />}
              onClick={() => setReopenTarget(record)}
            >
              Re-open
            </Button>
          )}
          {record.summary ? (
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => setSummaryTarget(record)}
            >
              Summary
            </Button>
          ) : null}
        </Space>
      ),
    },
  ];

  const renderMonthlyTab = () => {
    if (periodsQuery.isPending) {
      return (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      );
    }

    if (periodsQuery.isError || !periodsQuery.data) {
      return (
        <Alert
          type="error"
          showIcon
          title="Unable to load closing periods"
          description={parseApiError(periodsQuery.error).message}
          action={
            <Button
              icon={<ReloadOutlined />}
              loading={periodsQuery.isFetching}
              onClick={() => {
                void periodsQuery.refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      );
    }

    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Table<ClosingPeriod>
          rowKey="period_id"
          columns={periodColumns}
          dataSource={periodsQuery.data}
          loading={periodsQuery.isFetching}
          pagination={false}
          locale={{ emptyText: 'No periods found for this fiscal year.' }}
        />
      </Card>
    );
  };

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
          Period closing
        </Typography.Title>

        {fiscalYears.length > 0 ? (
          <Space size={8} align="center">
            <Typography.Text type="secondary">Fiscal year</Typography.Text>
            <Select
              value={activeFiscalYear?.id}
              style={{ width: 220 }}
              options={fiscalYears.map((fy) => ({
                value: fy.id,
                label: `${fy.name} (${fy.status})`,
              }))}
              onChange={(value) => setSelectedFiscalYearId(value)}
            />
          </Space>
        ) : null}
      </div>

      {fiscalYearsQuery.isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : fiscalYearsQuery.isError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load fiscal years"
          description={parseApiError(fiscalYearsQuery.error).message}
          action={
            <Button
              icon={<ReloadOutlined />}
              loading={fiscalYearsQuery.isFetching}
              onClick={() => {
                void fiscalYearsQuery.refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : !activeFiscalYear ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Empty description="No fiscal years configured yet." />
        </Card>
      ) : (
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'monthly',
              label: 'Monthly closing',
              children: renderMonthlyTab(),
            },
            {
              key: 'annual',
              label: 'Annual closing',
              children: (
                <AnnualClosingTab
                  fiscalYear={activeFiscalYear}
                  onClosed={() => {
                    messageApi.success('Fiscal year closed');
                  }}
                />
              ),
            },
          ]}
        />
      )}

      <CloseMonthModal
        period={closingTarget}
        onClose={() => setClosingTarget(null)}
        onClosed={(closedPeriod) => {
          messageApi.success(`${closedPeriod.name} closed`);
        }}
      />

      <ReopenMonthModal
        period={reopenTarget}
        onClose={() => setReopenTarget(null)}
        onReopened={(reopenedPeriod) => {
          messageApi.success(`${reopenedPeriod.name} re-opened`);
        }}
      />

      <Drawer
        title={
          summaryTarget ? `Closing summary — ${summaryTarget.name}` : 'Summary'
        }
        open={summaryTarget !== null}
        onClose={() => setSummaryTarget(null)}
        size={520}
      >
        {summaryTarget?.summary ? (
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="Period">
                {formatDate(summaryTarget.start_date)} –{' '}
                {formatDate(summaryTarget.end_date)}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                {summaryTarget.status === 'closed' ? (
                  <Tag color="default" icon={<CheckCircleOutlined />}>
                    Closed
                  </Tag>
                ) : (
                  <Tag color="success">Open</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Closing stock value">
                {formatMoney(summaryTarget.summary.closing_stock_value, {
                  prefix: true,
                })}
              </Descriptions.Item>
              <Descriptions.Item label="Gross profit">
                {formatMoney(summaryTarget.summary.gross_profit, {
                  prefix: true,
                })}
              </Descriptions.Item>
              <Descriptions.Item label="Net profit">
                {formatMoney(summaryTarget.summary.net_profit, {
                  prefix: true,
                })}
              </Descriptions.Item>
            </Descriptions>

            <Typography.Title level={5} style={{ margin: 0 }}>
              Partner shares
            </Typography.Title>
            <Table<ClosingPartnerShare>
              rowKey="partner_id"
              columns={partnerShareColumns}
              dataSource={summaryTarget.summary.partner_shares}
              pagination={false}
              size="small"
            />
          </Space>
        ) : null}
      </Drawer>
    </div>
  );
}
