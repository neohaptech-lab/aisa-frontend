import { useEffect, useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Row,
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
import {
  useAllSalespersons,
  useCommissionStatement,
  type CommissionStatementRow,
} from '../../api/commissions';
import { parseApiError } from '../../api/errors';
import { formatDate, formatMoney } from '../../utils/format';

interface CommissionStatementTabProps {
  selectedSalespersonId: number | undefined;
  onSalespersonChange: (id: number | undefined) => void;
}

const SOURCE_LABELS: Record<string, string> = {
  sale: 'Sale',
  sale_return: 'Sale return',
  return: 'Sale return',
  payment: 'Commission payment',
  commission_payment: 'Commission payment',
};

function formatSourceLabel(source: string): string {
  if (source in SOURCE_LABELS) {
    return SOURCE_LABELS[source];
  }
  const normalized = source.replace(/_/g, ' ').trim();
  if (!normalized) {
    return '-';
  }
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

const STATEMENT_COLUMNS: ColumnsType<CommissionStatementRow> = [
  {
    title: 'Date',
    dataIndex: 'date',
    key: 'date',
    width: 130,
    render: (value: string) => formatDate(value),
  },
  {
    title: 'Number',
    dataIndex: 'number',
    key: 'number',
    width: 140,
  },
  {
    title: 'Source',
    dataIndex: 'source',
    key: 'source',
    width: 160,
    render: (value: string) => (
      <Tag style={{ margin: 0 }}>{formatSourceLabel(value)}</Tag>
    ),
  },
  {
    title: 'Sale amount (Rs)',
    dataIndex: 'sale_amount',
    key: 'sale_amount',
    align: 'right',
    width: 150,
    render: (value: string | null | undefined) => formatMoney(value),
  },
  {
    title: 'Earned (Rs)',
    dataIndex: 'commission_earned',
    key: 'commission_earned',
    align: 'right',
    width: 140,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Reversed (Rs)',
    dataIndex: 'commission_reversed',
    key: 'commission_reversed',
    align: 'right',
    width: 140,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Paid (Rs)',
    dataIndex: 'commission_paid',
    key: 'commission_paid',
    align: 'right',
    width: 140,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Balance (Rs)',
    dataIndex: 'balance',
    key: 'balance',
    align: 'right',
    width: 150,
    render: (value: string) => formatMoney(value),
  },
];

export function CommissionStatementTab({
  selectedSalespersonId,
  onSalespersonChange,
}: CommissionStatementTabProps) {
  const { token } = theme.useToken();
  const [range, setRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);

  const salespersonsQuery = useAllSalespersons();

  useEffect(() => {
    if (
      selectedSalespersonId === undefined &&
      salespersonsQuery.data &&
      salespersonsQuery.data.length > 0
    ) {
      onSalespersonChange(salespersonsQuery.data[0].id);
    }
  }, [selectedSalespersonId, salespersonsQuery.data, onSalespersonChange]);

  const from = range?.[0]?.format('YYYY-MM-DD');
  const to = range?.[1]?.format('YYYY-MM-DD');

  const statementQuery = useCommissionStatement(
    selectedSalespersonId
      ? {
          salesperson_id: selectedSalespersonId,
          from,
          to,
        }
      : null,
  );

  const summaryItems: { label: string; value: string }[] = statementQuery.data
    ? [
        {
          label: 'Opening balance (Rs)',
          value: formatMoney(statementQuery.data.opening_balance),
        },
        ...(statementQuery.data.total_sales !== undefined
          ? [
              {
                label: 'Sales (Rs)',
                value: formatMoney(statementQuery.data.total_sales),
              },
            ]
          : []),
        ...(statementQuery.data.total_returns !== undefined
          ? [
              {
                label: 'Returns (Rs)',
                value: formatMoney(statementQuery.data.total_returns),
              },
            ]
          : []),
        {
          label: 'Earned (Rs)',
          value: formatMoney(statementQuery.data.total_earned),
        },
        {
          label: 'Returns reversed (Rs)',
          value: formatMoney(statementQuery.data.total_reversed),
        },
        {
          label: 'Paid (Rs)',
          value: formatMoney(statementQuery.data.total_paid),
        },
        {
          label: 'Closing balance (Rs)',
          value: formatMoney(statementQuery.data.closing_balance),
        },
      ]
    : [];

  return (
    <div>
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
          <Select<number>
            value={selectedSalespersonId}
            onChange={(value) => onSalespersonChange(value)}
            showSearch
            optionFilterProp="label"
            placeholder="Select salesperson"
            loading={salespersonsQuery.isPending}
            notFoundContent="No salespersons found"
            style={{ width: 240 }}
            options={(salespersonsQuery.data ?? []).map((sp) => ({
              value: sp.id,
              label: sp.name,
            }))}
          />
          <DatePicker.RangePicker
            format="DD-MMM-YYYY"
            value={range}
            onChange={(next) => setRange(next)}
          />
        </Space>
      </div>

      {!selectedSalespersonId ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Empty description="Select a salesperson to view their commission statement" />
        </Card>
      ) : statementQuery.isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : statementQuery.isError || !statementQuery.data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load commission statement"
          description={parseApiError(statementQuery.error).message}
          action={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={statementQuery.isFetching}
              onClick={() => {
                void statementQuery.refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <div>
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            {summaryItems.map((item) => (
              <Col xs={24} sm={12} md={8} lg={4} key={item.label}>
                <Card
                  size="small"
                  style={{ borderColor: token.colorBorderSecondary }}
                >
                  <Typography.Text type="secondary">
                    {item.label}
                  </Typography.Text>
                  <div style={{ marginTop: 8 }}>
                    <Typography.Text strong style={{ fontSize: 16 }}>
                      {item.value}
                    </Typography.Text>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>

          <Card
            style={{ borderColor: token.colorBorderSecondary }}
            styles={{ body: { padding: 0 } }}
          >
            <Table<CommissionStatementRow>
              rowKey={(row, idx) => `${row.date}-${row.number}-${idx}`}
              columns={STATEMENT_COLUMNS}
              dataSource={statementQuery.data.rows}
              loading={statementQuery.isFetching}
              pagination={false}
              scroll={{ x: 'max-content' }}
              locale={{
                emptyText: 'No commission entries for the selected period',
              }}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
