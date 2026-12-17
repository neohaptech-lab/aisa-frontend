import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Descriptions, Drawer, Spin } from 'antd';
import { parseApiError } from '../../api/errors';
import { useExpense } from '../../api/expenses';
import { NatureTag } from '../../components/AccountSelect';
import { formatDate, formatMoney } from '../../utils/format';
import { AdjustmentStatusTag } from '../stock/AdjustmentStatusTag';

interface Props {
  expenseId: number | null;
  cashAccountNameById: Map<number, string>;
  onClose: () => void;
}

export function ExpenseDetailDrawer({
  expenseId,
  cashAccountNameById,
  onClose,
}: Props) {
  const open = expenseId !== null;
  const query = useExpense(expenseId, open);
  const expense = query.data;

  return (
    <Drawer
      title={expense ? `Expense ${expense.number}` : 'Expense'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !expense ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load expense"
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
        <Descriptions column={1} size="small">
          <Descriptions.Item label="Date">
            {formatDate(expense.date)}
          </Descriptions.Item>
          <Descriptions.Item label="Expense account">
            {`${expense.account.code} - ${expense.account.name}`}
          </Descriptions.Item>
          <Descriptions.Item label="Nature">
            <NatureTag nature={expense.nature} />
          </Descriptions.Item>
          <Descriptions.Item label="Amount (Rs)">
            {formatMoney(expense.amount)}
          </Descriptions.Item>
          <Descriptions.Item label="Payment mode">
            {expense.payment_mode === 'cash'
              ? 'Paid now (cash/bank)'
              : 'Payable to party'}
          </Descriptions.Item>
          {expense.payment_mode === 'cash' && expense.cash_account_id !== null && (
            <Descriptions.Item label="Cash/bank account">
              {cashAccountNameById.get(expense.cash_account_id) ??
                `#${expense.cash_account_id}`}
            </Descriptions.Item>
          )}
          {expense.payment_mode === 'party' && (
            <Descriptions.Item label="Party">
              {expense.party
                ? `${expense.party.code} - ${expense.party.name}`
                : expense.party_id
                  ? `#${expense.party_id}`
                  : '-'}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Remarks">
            {expense.remarks || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <AdjustmentStatusTag status={expense.status} />
          </Descriptions.Item>
          {expense.status === 'cancelled' && (
            <Descriptions.Item label="Cancel reason">
              {expense.cancel_reason || '-'}
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </Drawer>
  );
}
