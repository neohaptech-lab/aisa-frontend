import { useMemo } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Drawer,
  Spin,
  Table,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAllCashAccounts } from '../../api/cash';
import { parseApiError } from '../../api/errors';
import { useReceipt, type ReceiptAllocation } from '../../api/receipts';
import { formatDate, formatMoney } from '../../utils/format';
import { CashDocStatusTag } from './CashDocStatusTag';

const allocationColumns: ColumnsType<ReceiptAllocation> = [
  {
    title: 'Sale',
    dataIndex: 'sale_number',
    key: 'sale_number',
  },
  {
    title: 'Outstanding before (Rs)',
    dataIndex: 'outstanding_before',
    key: 'outstanding_before',
    align: 'right',
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Allocated (Rs)',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    render: (value: string) => formatMoney(value),
  },
];

interface Props {
  receiptId: number | null;
  onClose: () => void;
}

export function ReceiptDetailDrawer({ receiptId, onClose }: Props) {
  const open = receiptId !== null;
  const query = useReceipt(receiptId, open);
  const cashAccountsQuery = useAllCashAccounts();
  const receipt = query.data;

  const cashAccountNames = useMemo(() => {
    const map: Record<number, string> = {};
    for (const acc of cashAccountsQuery.data ?? []) {
      map[acc.id] = acc.name;
    }
    return map;
  }, [cashAccountsQuery.data]);

  return (
    <Drawer
      title={receipt ? `Receipt ${receipt.number}` : 'Receipt'}
      placement="right"
      width={620}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !receipt ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load receipt"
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
              {formatDate(receipt.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <CashDocStatusTag status={receipt.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Customer">
              {`${receipt.party.code} - ${receipt.party.name}`}
            </Descriptions.Item>
            <Descriptions.Item label="Cash / bank account">
              {cashAccountNames[receipt.cash_account_id] ??
                `Account #${receipt.cash_account_id}`}
            </Descriptions.Item>
            <Descriptions.Item label="Amount (Rs)">
              <Typography.Text strong>
                {formatMoney(receipt.amount)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Discount allowed (Rs)">
              {formatMoney(receipt.discount_allowed)}
            </Descriptions.Item>
            <Descriptions.Item label="Allocation mode">
              {receipt.allocation_mode === 'manual' ? 'Manual' : 'Oldest first'}
            </Descriptions.Item>
            <Descriptions.Item label="Excess to advance (Rs)">
              {formatMoney(receipt.excess_to_advance)}
            </Descriptions.Item>
            <Descriptions.Item label="Remarks" span={2}>
              {receipt.remarks || '-'}
            </Descriptions.Item>
            {receipt.status === 'cancelled' && (
              <Descriptions.Item label="Cancel reason" span={2}>
                {receipt.cancel_reason || '-'}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Typography.Title level={5} style={{ marginTop: 16, marginBottom: 8 }}>
            Allocations
          </Typography.Title>
          <Table<ReceiptAllocation>
            rowKey={(row, index) => `${row.sale_id}-${index}`}
            columns={allocationColumns}
            dataSource={receipt.allocations ?? []}
            pagination={false}
            size="small"
            locale={{ emptyText: 'No invoice allocations' }}
          />
        </>
      )}
    </Drawer>
  );
}
