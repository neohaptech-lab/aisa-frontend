import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Drawer, Skeleton, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import { useItemPriceHistory, type ItemPriceHistoryRow } from '../../api/items';
import { formatDate, formatMoney } from '../../utils/format';

const columns: ColumnsType<ItemPriceHistoryRow> = [
  {
    title: 'Date',
    dataIndex: 'date',
    key: 'date',
    width: 130,
    render: (value: string) => formatDate(value),
  },
  {
    title: 'Old sale price (Rs)',
    dataIndex: 'old_sale_price',
    key: 'old_sale_price',
    align: 'right',
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'New sale price (Rs)',
    dataIndex: 'new_sale_price',
    key: 'new_sale_price',
    align: 'right',
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Changed by',
    key: 'changed_by',
    render: (_, row) => row.changed_by?.full_name ?? '-',
  },
];

interface Props {
  itemId: number | null;
  itemName?: string;
  onClose: () => void;
}

export function ItemPriceHistoryDrawer({ itemId, itemName, onClose }: Props) {
  const open = itemId !== null;
  const query = useItemPriceHistory(itemId);

  return (
    <Drawer
      title={itemName ? `Price history - ${itemName}` : 'Price history'}
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : query.isError || !query.data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load price history"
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
        <Table<ItemPriceHistoryRow>
          rowKey={(row, index) => `${row.date}-${index}`}
          columns={columns}
          dataSource={query.data}
          pagination={false}
          size="small"
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: 'No price changes recorded' }}
        />
      )}
    </Drawer>
  );
}
