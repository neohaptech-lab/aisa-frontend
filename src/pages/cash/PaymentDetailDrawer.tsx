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
import { usePayment, type PaymentAllocation } from '../../api/payments';
import { formatDate, formatMoney } from '../../utils/format';
import { CashDocStatusTag } from './CashDocStatusTag';

const allocationColumns: ColumnsType<PaymentAllocation> = [
  {
    title: 'Purchase',
    dataIndex: 'purchase_number',
    key: 'purchase_number',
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
  paymentId: number | null;
  onClose: () => void;
}

export function PaymentDetailDrawer({ paymentId, onClose }: Props) {
  const open = paymentId !== null;
  const query = usePayment(paymentId, open);
  const cashAccountsQuery = useAllCashAccounts();
  const payment = query.data;

  const cashAccountNames = useMemo(() => {
    const map: Record<number, string> = {};
    for (const acc of cashAccountsQuery.data ?? []) {
      map[acc.id] = acc.name;
    }
    return map;
  }, [cashAccountsQuery.data]);

  return (
    <Drawer
      title={payment ? `Payment ${payment.number}` : 'Payment'}
      placement="right"
      width={620}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !payment ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load payment"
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
              {formatDate(payment.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <CashDocStatusTag status={payment.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Supplier">
              {`${payment.party.code} - ${payment.party.name}`}
            </Descriptions.Item>
            <Descriptions.Item label="Cash / bank account">
              {cashAccountNames[payment.cash_account_id] ??
                `Account #${payment.cash_account_id}`}
            </Descriptions.Item>
            <Descriptions.Item label="Amount (Rs)">
              <Typography.Text strong>
                {formatMoney(payment.amount)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Discount received (Rs)">
              {formatMoney(payment.discount_received)}
            </Descriptions.Item>
            <Descriptions.Item label="Allocation mode">
              {payment.allocation_mode === 'manual' ? 'Manual' : 'Oldest first'}
            </Descriptions.Item>
            <Descriptions.Item label="Excess to advance (Rs)">
              {formatMoney(payment.excess_to_advance)}
            </Descriptions.Item>
            <Descriptions.Item label="Remarks" span={2}>
              {payment.remarks || '-'}
            </Descriptions.Item>
            {payment.status === 'cancelled' && (
              <Descriptions.Item label="Cancel reason" span={2}>
                {payment.cancel_reason || '-'}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Typography.Title level={5} style={{ marginTop: 16, marginBottom: 8 }}>
            Allocations
          </Typography.Title>
          <Table<PaymentAllocation>
            rowKey={(row, index) => `${row.purchase_id}-${index}`}
            columns={allocationColumns}
            dataSource={payment.allocations ?? []}
            pagination={false}
            size="small"
            locale={{ emptyText: 'No purchase allocations' }}
          />
        </>
      )}
    </Drawer>
  );
}
