import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Descriptions, Drawer, Spin, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import {
  ADJUSTMENT_REASON_LABELS,
  useStockAdjustment,
  type StockAdjustmentLine,
} from '../../api/stockAdjustments';
import { formatDate, formatMoney } from '../../utils/format';
import { AdjustmentStatusTag } from './AdjustmentStatusTag';

const columns: ColumnsType<StockAdjustmentLine> = [
  {
    title: 'Item',
    key: 'item',
    render: (_, line) => `${line.item.code} - ${line.item.name}`,
  },
  {
    title: 'Direction',
    dataIndex: 'direction',
    key: 'direction',
    width: 100,
    render: (value: string) => (value === 'increase' ? 'Increase' : 'Decrease'),
  },
  {
    title: 'Quantity',
    dataIndex: 'quantity',
    key: 'quantity',
    align: 'right',
    width: 90,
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
    title: 'Amount (Rs)',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    width: 120,
    render: (value: string) => formatMoney(value),
  },
];

interface Props {
  adjustmentId: number | null;
  onClose: () => void;
}

export function AdjustmentDetailDrawer({ adjustmentId, onClose }: Props) {
  const open = adjustmentId !== null;
  const query = useStockAdjustment(adjustmentId, open);
  const adjustment = query.data;

  return (
    <Drawer
      title={adjustment ? `Adjustment ${adjustment.number}` : 'Adjustment'}
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !adjustment ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load adjustment"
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
              {formatDate(adjustment.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <AdjustmentStatusTag status={adjustment.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Reason">
              {ADJUSTMENT_REASON_LABELS[adjustment.reason] ?? adjustment.reason}
            </Descriptions.Item>
            <Descriptions.Item label="Remarks">
              {adjustment.remarks || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Total increase (Rs)">
              {formatMoney(adjustment.total_increase)}
            </Descriptions.Item>
            <Descriptions.Item label="Total decrease (Rs)">
              {formatMoney(adjustment.total_decrease)}
            </Descriptions.Item>
            {adjustment.status === 'cancelled' && (
              <Descriptions.Item label="Cancel reason" span={2}>
                {adjustment.cancel_reason || '-'}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Table<StockAdjustmentLine>
            rowKey={(line, index) => `${line.item_id}-${index}`}
            columns={columns}
            dataSource={adjustment.lines}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />
        </>
      )}
    </Drawer>
  );
}
