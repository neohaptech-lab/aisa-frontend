import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Descriptions, Drawer, Spin, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import { useStockCount, type StockCountLine } from '../../api/stockCounts';
import { formatDate } from '../../utils/format';
import { StockCountStatusTag } from './StockCountStatusTag';

const columns: ColumnsType<StockCountLine> = [
  {
    title: 'Item',
    key: 'item',
    render: (_, line) => `${line.item.code} - ${line.item.name}`,
  },
  {
    title: 'System quantity',
    dataIndex: 'system_quantity',
    key: 'system_quantity',
    align: 'right',
    width: 140,
  },
  {
    title: 'Counted quantity',
    dataIndex: 'counted_quantity',
    key: 'counted_quantity',
    align: 'right',
    width: 150,
  },
  {
    title: 'Difference',
    dataIndex: 'difference',
    key: 'difference',
    align: 'right',
    width: 110,
  },
];

interface Props {
  countId: number | null;
  onClose: () => void;
}

export function StockCountDetailDrawer({ countId, onClose }: Props) {
  const open = countId !== null;
  const query = useStockCount(countId, open);
  const count = query.data;

  return (
    <Drawer
      title={count ? `Stock count #${count.id}` : 'Stock count'}
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !count ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load stock count"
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
              {formatDate(count.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <StockCountStatusTag status={count.status} />
            </Descriptions.Item>
          </Descriptions>
          <Table<StockCountLine>
            rowKey={(line, index) => `${line.item_id}-${index}`}
            columns={columns}
            dataSource={count.lines}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />
        </>
      )}
    </Drawer>
  );
}
