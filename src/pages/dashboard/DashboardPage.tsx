import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Row,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  parseApiError,
  useDashboard,
  type LowStockItem,
  type OverdueLoanItem,
  type OverdueReceivableItem,
} from '../../api';
import { formatDate, formatMoney } from '../../utils/format';

interface MetricCardProps {
  label: string;
  value: string;
  badge?: string;
}

function MetricCard({ label, value, badge }: MetricCardProps) {
  const { token } = theme.useToken();

  return (
    <Card
      style={{ borderColor: token.colorBorderSecondary, height: '100%' }}
      styles={{ body: { padding: 16 } }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 8,
        }}
      >
        <Typography.Text
          type="secondary"
          style={{ fontSize: 12, fontWeight: 400 }}
        >
          {label}
        </Typography.Text>
        {badge ? <Tag style={{ margin: 0 }}>{badge}</Tag> : null}
      </div>
      <Typography.Text
        style={{
          fontSize: 20,
          fontWeight: 600,
          color: token.colorTextBase,
          display: 'block',
        }}
      >
        {value}
      </Typography.Text>
    </Card>
  );
}

function SectionHeading({ children }: { children: string }) {
  return (
    <Typography.Title
      level={3}
      style={{
        fontSize: 16,
        fontWeight: 600,
        marginTop: 0,
        marginBottom: 12,
      }}
    >
      {children}
    </Typography.Title>
  );
}

function DashboardSkeleton() {
  const { token } = theme.useToken();

  return (
    <Space orientation="vertical" size={24} style={{ width: '100%' }}>
      {[0, 1].map((rowIndex) => (
        <div key={rowIndex}>
          <Skeleton.Input
            active
            size="small"
            style={{ width: 140, marginBottom: 12 }}
          />
          <Row gutter={[16, 16]}>
            {[0, 1, 2, 3].map((colIndex) => (
              <Col key={colIndex} xs={24} sm={12} lg={6}>
                <Card style={{ borderColor: token.colorBorderSecondary }}>
                  <Skeleton active title={{ width: '50%' }} paragraph={{ rows: 1 }} />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      ))}

      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
    </Space>
  );
}

const lowStockColumns: ColumnsType<LowStockItem> = [
  {
    title: 'Code',
    dataIndex: 'code',
    key: 'code',
    width: 120,
  },
  {
    title: 'Item',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Quantity',
    dataIndex: 'quantity',
    key: 'quantity',
    align: 'right',
    width: 120,
  },
  {
    title: 'Min stock',
    dataIndex: 'min_stock',
    key: 'min_stock',
    align: 'right',
    width: 120,
  },
  {
    title: 'Status',
    key: 'status',
    width: 120,
    render: () => <Tag color="warning">Low stock</Tag>,
  },
];

const overdueReceivablesColumns: ColumnsType<OverdueReceivableItem> = [
  {
    title: 'Party',
    dataIndex: 'party',
    key: 'party',
  },
  {
    title: 'Amount (Rs)',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    width: 160,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Age',
    dataIndex: 'age_days',
    key: 'age_days',
    align: 'right',
    width: 120,
    render: (days: number) => `${days} days`,
  },
  {
    title: 'Status',
    key: 'status',
    width: 120,
    render: () => <Tag color="error">Overdue</Tag>,
  },
];

const overdueLoansColumns: ColumnsType<OverdueLoanItem> = [
  {
    title: 'Party',
    dataIndex: 'party',
    key: 'party',
  },
  {
    title: 'Outstanding (Rs)',
    dataIndex: 'outstanding',
    key: 'outstanding',
    align: 'right',
    width: 160,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Expected repayment',
    dataIndex: 'expected_repayment_date',
    key: 'expected_repayment_date',
    width: 160,
    render: (value: string) => formatDate(value),
  },
  {
    title: 'Status',
    key: 'status',
    width: 120,
    render: () => <Tag color="error">Overdue</Tag>,
  },
];

export function DashboardPage() {
  const { token } = theme.useToken();
  const { data, isPending, isError, error, refetch, isFetching } =
    useDashboard();

  const header = (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: 8,
        marginBottom: 24,
      }}
    >
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, margin: 0 }}
      >
        Dashboard
      </Typography.Title>
      {data?.as_of ? (
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          As of {formatDate(data.as_of, true)}
        </Typography.Text>
      ) : null}
    </div>
  );

  if (isPending) {
    return (
      <div>
        {header}
        <DashboardSkeleton />
      </div>
    );
  }

  if (isError || !data) {
    const apiError = parseApiError(error);
    return (
      <div>
        {header}
        <Alert
          type="error"
          showIcon
          title="Unable to load dashboard"
          description={apiError.message}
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
      </div>
    );
  }

  const overdueReceivables = data.overdue_receivables ?? [];
  const overdueLoans = data.overdue_loans ?? [];
  const hasOverdueReceivables = overdueReceivables.length > 0;
  const hasOverdueLoans = overdueLoans.length > 0;

  return (
    <div>
      {header}

      <Space orientation="vertical" size={24} style={{ width: '100%' }}>
        <section>
          <SectionHeading>Today</SectionHeading>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Sales"
                value={formatMoney(data.today.sales, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Purchases"
                value={formatMoney(data.today.purchases, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Expenses"
                value={formatMoney(data.today.expenses, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Gross profit"
                value={formatMoney(data.today.gross_profit, true)}
              />
            </Col>
          </Row>
        </section>

        <section>
          <SectionHeading>This month</SectionHeading>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Sales"
                value={formatMoney(data.this_month.sales, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Purchases"
                value={formatMoney(data.this_month.purchases, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Expenses"
                value={formatMoney(data.this_month.expenses, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <MetricCard
                label="Gross profit"
                value={formatMoney(data.this_month.gross_profit, true)}
              />
            </Col>
          </Row>
        </section>

        <section>
          <SectionHeading>Cash and bank balances</SectionHeading>
          <Row gutter={[16, 16]}>
            {data.cash_balances.map((account) => (
              <Col key={account.cash_account_id} xs={24} sm={12} lg={6}>
                <MetricCard
                  label={account.name}
                  value={formatMoney(account.balance, true)}
                  badge={
                    account.kind.charAt(0).toUpperCase() + account.kind.slice(1)
                  }
                />
              </Col>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading>Party balances</SectionHeading>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={8}>
              <MetricCard
                label="Total receivables"
                value={formatMoney(data.total_receivables, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <MetricCard
                label="Total payables"
                value={formatMoney(data.total_payables, true)}
              />
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <MetricCard
                label="Customer advances"
                value={formatMoney(data.total_customer_advances, true)}
              />
            </Col>
          </Row>
        </section>

        <section>
          <Card
            title="Low stock"
            style={{ borderColor: token.colorBorderSecondary }}
            styles={{ body: { padding: 0 } }}
          >
            <Table<LowStockItem>
              rowKey="item_id"
              columns={lowStockColumns}
              dataSource={data.low_stock}
              pagination={false}
              locale={{ emptyText: 'No low stock items' }}
            />
          </Card>
        </section>

        {hasOverdueReceivables ? (
          <section>
            <Card
              title="Overdue receivables"
              style={{ borderColor: token.colorBorderSecondary }}
              styles={{ body: { padding: 0 } }}
            >
              <Table<OverdueReceivableItem>
                rowKey="party_id"
                columns={overdueReceivablesColumns}
                dataSource={overdueReceivables}
                pagination={false}
              />
            </Card>
          </section>
        ) : null}

        {hasOverdueLoans ? (
          <section>
            <Card
              title="Overdue loans"
              style={{ borderColor: token.colorBorderSecondary }}
              styles={{ body: { padding: 0 } }}
            >
              <Table<OverdueLoanItem>
                rowKey="loan_id"
                columns={overdueLoansColumns}
                dataSource={overdueLoans}
                pagination={false}
              />
            </Card>
          </section>
        ) : null}
      </Space>
    </div>
  );
}
