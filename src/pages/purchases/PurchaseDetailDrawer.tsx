import { useMemo } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Divider,
  Drawer,
  Spin,
  Table,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAllCashAccounts } from '../../api/cash';
import { parseApiError } from '../../api/errors';
import {
  usePurchase,
  type PurchaseDirectCost,
  type PurchaseLine,
  type PurchaseSettlement,
  type PurchaseSettlementType,
} from '../../api/purchases';
import { formatDate, formatMoney } from '../../utils/format';
import { PurchaseStatusTag } from './PurchaseStatusTag';

const SETTLEMENT_LABELS: Record<PurchaseSettlementType, string> = {
  cash: 'Cash',
  credit: 'Credit (Payable)',
  party_receivable: 'Party receivable',
};

const lineColumns: ColumnsType<PurchaseLine> = [
  {
    title: 'Item',
    key: 'item',
    render: (_, line) => `${line.item.code} - ${line.item.name}`,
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
];

interface Props {
  purchaseId: number | null;
  onClose: () => void;
}

export function PurchaseDetailDrawer({ purchaseId, onClose }: Props) {
  const open = purchaseId !== null;
  const query = usePurchase(purchaseId, open);
  const cashAccountsQuery = useAllCashAccounts();
  const purchase = query.data;

  const cashAccountNames = useMemo(() => {
    const map: Record<number, string> = {};
    for (const acc of cashAccountsQuery.data ?? []) {
      map[acc.id] = acc.name;
    }
    return map;
  }, [cashAccountsQuery.data]);

  const directCostColumns: ColumnsType<PurchaseDirectCost> = [
    {
      title: 'Account',
      key: 'account',
      render: (_, row) => `${row.account.code} - ${row.account.name}`,
    },
    {
      title: 'Payment source',
      key: 'paid_from',
      render: (_, row) =>
        row.paid_from_cash_account_id != null
          ? (cashAccountNames[row.paid_from_cash_account_id] ??
            `Account #${row.paid_from_cash_account_id}`)
          : 'Payable',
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

  const settlementColumns: ColumnsType<PurchaseSettlement> = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (value: PurchaseSettlementType) =>
        SETTLEMENT_LABELS[value] ?? value,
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
      title={purchase ? `Purchase ${purchase.number}` : 'Purchase'}
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !purchase ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load purchase"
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
              {formatDate(purchase.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <PurchaseStatusTag status={purchase.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Supplier">
              {`${purchase.supplier.code} - ${purchase.supplier.name}`}
            </Descriptions.Item>
            <Descriptions.Item label="Ref no.">
              {purchase.ref_no || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Remarks" span={2}>
              {purchase.remarks || '-'}
            </Descriptions.Item>
            {purchase.status === 'cancelled' && (
              <Descriptions.Item label="Cancel reason" span={2}>
                {purchase.cancel_reason || '-'}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Typography.Title level={5} style={{ marginTop: 16, marginBottom: 8 }}>
            Lines
          </Typography.Title>
          <Table<PurchaseLine>
            rowKey={(line, index) => `${line.id ?? line.item_id}-${index}`}
            columns={lineColumns}
            dataSource={purchase.lines}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />

          {purchase.direct_costs && purchase.direct_costs.length > 0 && (
            <>
              <Typography.Title
                level={5}
                style={{ marginTop: 16, marginBottom: 8 }}
              >
                Direct costs
              </Typography.Title>
              <Table<PurchaseDirectCost>
                rowKey={(row, index) => `${row.account_id}-${index}`}
                columns={directCostColumns}
                dataSource={purchase.direct_costs}
                pagination={false}
                size="small"
              />
            </>
          )}

          {purchase.settlements && purchase.settlements.length > 0 && (
            <>
              <Typography.Title
                level={5}
                style={{ marginTop: 16, marginBottom: 8 }}
              >
                Settlements
              </Typography.Title>
              <Table<PurchaseSettlement>
                rowKey={(row, index) => `${row.type}-${index}`}
                columns={settlementColumns}
                dataSource={purchase.settlements}
                pagination={false}
                size="small"
              />
            </>
          )}

          <Divider style={{ margin: '16px 0' }} />

          <Descriptions column={2} size="small">
            <Descriptions.Item label="Gross total (Rs)">
              {formatMoney(purchase.gross_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Line discounts (Rs)">
              {formatMoney(purchase.line_discount_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Bill discount (Rs)">
              {formatMoney(purchase.bill_discount_amount)}
            </Descriptions.Item>
            <Descriptions.Item label="Direct costs (Rs)">
              {formatMoney(purchase.direct_cost_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Net total (Rs)">
              <Typography.Text strong>
                {formatMoney(purchase.net_total)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Paid amount (Rs)">
              {formatMoney(purchase.paid_amount)}
            </Descriptions.Item>
            <Descriptions.Item label="Balance due (Rs)">
              {formatMoney(purchase.balance_due)}
            </Descriptions.Item>
          </Descriptions>
        </>
      )}
    </Drawer>
  );
}
