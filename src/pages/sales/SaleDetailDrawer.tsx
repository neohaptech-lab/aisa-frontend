import { useMemo } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Divider,
  Drawer,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAllCashAccounts } from '../../api/cash';
import { parseApiError } from '../../api/errors';
import {
  useSale,
  type SaleLine,
  type SaleSettlement,
  type SaleSettlementType,
} from '../../api/sales';
import { formatDate, formatMoney } from '../../utils/format';
import { SaleStatusTag } from './SaleStatusTag';

const SETTLEMENT_LABELS: Record<SaleSettlementType, string> = {
  cash: 'Cash',
  credit: 'Credit (Receivable)',
  advance: 'Advance',
  party_payable: 'Party payable',
};

const lineColumns: ColumnsType<SaleLine> = [
  {
    title: 'Item',
    key: 'item',
    render: (_, line) => (
      <Space size={8} wrap>
        <span>{`${line.item.code} - ${line.item.name}`}</span>
        {line.below_cost && (
          <Tag color="warning" style={{ margin: 0 }}>
            Below cost
          </Tag>
        )}
      </Space>
    ),
  },
  {
    title: 'Quantity',
    dataIndex: 'quantity',
    key: 'quantity',
    align: 'right',
    width: 90,
  },
  {
    title: 'Unit price (Rs)',
    dataIndex: 'unit_price',
    key: 'unit_price',
    align: 'right',
    width: 120,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Line amount (Rs)',
    dataIndex: 'line_amount',
    key: 'line_amount',
    align: 'right',
    width: 130,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Discount (Rs)',
    dataIndex: 'discount_amount',
    key: 'discount_amount',
    align: 'right',
    width: 110,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Net amount (Rs)',
    dataIndex: 'net_amount',
    key: 'net_amount',
    align: 'right',
    width: 130,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Unit cost (Rs)',
    dataIndex: 'unit_cost',
    key: 'unit_cost',
    align: 'right',
    width: 120,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Gross profit (Rs)',
    dataIndex: 'gross_profit',
    key: 'gross_profit',
    align: 'right',
    width: 130,
    render: (value: string) => formatMoney(value),
  },
];

interface Props {
  saleId: number | null;
  onClose: () => void;
}

export function SaleDetailDrawer({ saleId, onClose }: Props) {
  const open = saleId !== null;
  const query = useSale(saleId, open);
  const cashAccountsQuery = useAllCashAccounts();
  const sale = query.data;

  const cashAccountNames = useMemo(() => {
    const map: Record<number, string> = {};
    for (const acc of cashAccountsQuery.data ?? []) {
      map[acc.id] = acc.name;
    }
    return map;
  }, [cashAccountsQuery.data]);

  const settlementColumns: ColumnsType<SaleSettlement> = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (value: SaleSettlementType) => SETTLEMENT_LABELS[value] ?? value,
    },
    {
      title: 'Cash account',
      key: 'cash_account',
      render: (_, row) =>
        row.cash_account_id != null
          ? (cashAccountNames[row.cash_account_id] ??
            `Account #${row.cash_account_id}`)
          : '-',
    },
    {
      title: 'Amount (Rs)',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      width: 140,
      render: (value: string) => formatMoney(value),
    },
  ];

  return (
    <Drawer
      title={sale ? `Sale ${sale.number}` : 'Sale'}
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !sale ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load sale"
          description={parseApiError(query.error).message}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              loading={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <>
          <Descriptions column={2} size="small" style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Date">
              {formatDate(sale.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <SaleStatusTag status={sale.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Customer">
              {sale.customer
                ? `${sale.customer.code} - ${sale.customer.name}`
                : 'Walk-in customer'}
            </Descriptions.Item>
            <Descriptions.Item label="Salesperson">
              {sale.salesperson ? sale.salesperson.name : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Ref no.">
              {sale.ref_no || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Remarks">
              {sale.remarks || '-'}
            </Descriptions.Item>
            {sale.status === 'cancelled' && (
              <Descriptions.Item label="Cancel reason" span={2}>
                {sale.cancel_reason || '-'}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Typography.Title level={5} style={{ marginTop: 16, marginBottom: 8 }}>
            Lines
          </Typography.Title>
          <Table<SaleLine>
            rowKey={(line, index) => `${line.id ?? line.item_id}-${index}`}
            columns={lineColumns}
            dataSource={sale.lines}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />

          {sale.settlements && sale.settlements.length > 0 && (
            <>
              <Typography.Title
                level={5}
                style={{ marginTop: 16, marginBottom: 8 }}
              >
                Settlements
              </Typography.Title>
              <Table<SaleSettlement>
                rowKey={(row, index) => `${row.type}-${index}`}
                columns={settlementColumns}
                dataSource={sale.settlements}
                pagination={false}
                size="small"
              />
            </>
          )}

          <Divider style={{ margin: '16px 0' }} />

          <Descriptions column={2} size="small">
            <Descriptions.Item label="Gross total (Rs)">
              {formatMoney(sale.gross_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Line discounts (Rs)">
              {formatMoney(sale.line_discount_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Bill discount (Rs)">
              {formatMoney(sale.bill_discount_amount)}
            </Descriptions.Item>
            <Descriptions.Item label="Net total (Rs)">
              <Typography.Text strong>
                {formatMoney(sale.net_total)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Cost total (Rs)">
              {formatMoney(sale.cost_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Gross profit (Rs)">
              {formatMoney(sale.gross_profit)}
            </Descriptions.Item>
            <Descriptions.Item label="Commission (Rs)">
              {formatMoney(sale.commission_amount)}
            </Descriptions.Item>
            <Descriptions.Item label="Paid amount (Rs)">
              {formatMoney(sale.paid_amount)}
            </Descriptions.Item>
            <Descriptions.Item label="Balance due (Rs)">
              {formatMoney(sale.balance_due)}
            </Descriptions.Item>
          </Descriptions>
        </>
      )}
    </Drawer>
  );
}
