import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Descriptions, Drawer, Spin } from 'antd';
import { parseApiError } from '../../api/errors';
import { useIncome } from '../../api/incomes';
import { NatureTag } from '../../components/AccountSelect';
import { formatDate, formatMoney } from '../../utils/format';
import { AdjustmentStatusTag } from '../stock/AdjustmentStatusTag';

interface Props {
  incomeId: number | null;
  cashAccountNameById: Map<number, string>;
  onClose: () => void;
}

export function IncomeDetailDrawer({
  incomeId,
  cashAccountNameById,
  onClose,
}: Props) {
  const open = incomeId !== null;
  const query = useIncome(incomeId, open);
  const income = query.data;

  return (
    <Drawer
      title={income ? `Income ${income.number}` : 'Income'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !income ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load income"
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
            {formatDate(income.date)}
          </Descriptions.Item>
          <Descriptions.Item label="Income account">
            {`${income.account.code} - ${income.account.name}`}
          </Descriptions.Item>
          <Descriptions.Item label="Nature">
            <NatureTag nature={income.nature} />
          </Descriptions.Item>
          <Descriptions.Item label="Amount (Rs)">
            {formatMoney(income.amount)}
          </Descriptions.Item>
          <Descriptions.Item label="Receipt mode">
            {income.receipt_mode === 'cash'
              ? 'Received now (cash/bank)'
              : 'Receivable from party'}
          </Descriptions.Item>
          {income.receipt_mode === 'cash' && income.cash_account_id !== null && (
            <Descriptions.Item label="Cash/bank account">
              {cashAccountNameById.get(income.cash_account_id) ??
                `#${income.cash_account_id}`}
            </Descriptions.Item>
          )}
          {income.receipt_mode === 'party' && (
            <Descriptions.Item label="Party">
              {income.party
                ? `${income.party.code} - ${income.party.name}`
                : income.party_id
                  ? `#${income.party_id}`
                  : '-'}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Remarks">
            {income.remarks || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <AdjustmentStatusTag status={income.status} />
          </Descriptions.Item>
          {income.status === 'cancelled' && (
            <Descriptions.Item label="Cancel reason">
              {income.cancel_reason || '-'}
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </Drawer>
  );
}
