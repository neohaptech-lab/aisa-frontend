import { useMemo } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Drawer,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAllCashAccounts } from '../../api/cash';
import { parseApiError } from '../../api/errors';
import {
  useSaleReturn,
  type SaleReturnLine,
  type SaleReturnSettlementType,
} from '../../api/saleReturns';
import { formatDate, formatMoney } from '../../utils/format';
import { SaleStatusTag } from './SaleStatusTag';

const SETTLEMENT_LABELS: Record<SaleReturnSettlementType, string> = {
  cash_refund: 'Cash refund',
  reduce_receivable: 'Reduce receivable',
  to_advance: 'To advance',
};

const lineColumns: ColumnsType<SaleReturnLine> = [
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
    title: 'Discount reversed (Rs)',
    dataIndex: 'discount_reversed',
    key: 'discount_reversed',
    align: 'right',
    width: 150,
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
    title: 'Condition',
    dataIndex: 'is_damaged',
    key: 'is_damaged',
    width: 100,
    render: (isDamaged: boolean) =>
      isDamaged ? (
        <Tag color="warning" style={{ margin: 0 }}>
          Damaged
        </Tag>
      ) : (
        <Tag color="default" style={{ margin: 0 }}>
          Good
        </Tag>
      ),
  },
];

interface Props {
  returnId: number | null;
  onClose: () => void;
}

export function SaleReturnDetailDrawer({ returnId, onClose }: Props) {
  const open = returnId !== null;
  const query = useSaleReturn(returnId, open);
  const cashAccountsQuery = useAllCashAccounts();
  const data = query.data;

  const cashAccountNames = useMemo(() => {
    const map: Record<number, string> = {};
    for (const acc of cashAccountsQuery.data ?? []) {
      map[acc.id] = acc.name;
    }
    return map;
  }, [cashAccountsQuery.data]);

  return (
    <Drawer
      title={data ? `Sale return ${data.number}` : 'Sale return'}
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load sale return"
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
          <Descriptions column={2} size="small" style={{ marginBottom: 24 }}>
            <Descriptions.Item label="Date">
              {formatDate(data.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <SaleStatusTag status={data.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Customer">
              {`${data.customer.code} - ${data.customer.name}`}
            </Descriptions.Item>
            <Descriptions.Item label="Sale">
              {data.sale_number || 'Standalone'}
            </Descriptions.Item>
            <Descriptions.Item label="Settlement">
              {SETTLEMENT_LABELS[data.settlement.type] ?? data.settlement.type}
              {data.settlement.cash_account_id != null
                ? ` (${cashAccountNames[data.settlement.cash_account_id] ?? `Account #${data.settlement.cash_account_id}`})`
                : ''}
            </Descriptions.Item>
            <Descriptions.Item label="Net total (Rs)">
              <Typography.Text strong>
                {formatMoney(data.net_total)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Remarks" span={2}>
              {data.remarks || '-'}
            </Descriptions.Item>
            {data.status === 'cancelled' && (
              <Descriptions.Item label="Cancel reason" span={2}>
                {data.cancel_reason || '-'}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Table<SaleReturnLine>
            rowKey={(line, index) => `${line.id ?? line.item_id}-${index}`}
            columns={lineColumns}
            dataSource={data.lines}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />
        </>
      )}
    </Drawer>
  );
}
