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
import { useLoan, type LoanRepayment } from '../../api/loans';
import { formatDate, formatMoney } from '../../utils/format';
import { LoanStatusTags } from './LoanStatusTag';

interface Props {
  loanId: number | null;
  onClose: () => void;
}

export function LoanDetailDrawer({ loanId, onClose }: Props) {
  const open = loanId !== null;
  const query = useLoan(loanId, open);
  const cashAccountsQuery = useAllCashAccounts();
  const loan = query.data;

  const cashAccountNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const account of cashAccountsQuery.data ?? []) {
      map.set(
        account.id,
        account.bank_name
          ? `${account.name} (${account.bank_name})`
          : account.name,
      );
    }
    return map;
  }, [cashAccountsQuery.data]);

  const repaymentColumns: ColumnsType<LoanRepayment> = [
    {
      title: 'Number',
      dataIndex: 'number',
      key: 'number',
      width: 110,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Cash/bank account',
      dataIndex: 'cash_account_id',
      key: 'cash_account_id',
      render: (accountId: number) =>
        cashAccountNameById.get(accountId) ?? `#${accountId}`,
    },
    {
      title: 'Amount (Rs)',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      width: 130,
      render: (value: string) => formatMoney(value),
    },
  ];

  return (
    <Drawer
      title={loan ? `Loan ${loan.number}` : 'Loan'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !loan ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load loan"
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
          <Descriptions column={1} size="small" style={{ marginBottom: 24 }}>
            <Descriptions.Item label="Direction">
              {loan.direction === 'given' ? 'Loan given' : 'Loan taken'}
            </Descriptions.Item>
            <Descriptions.Item label="Person">
              {`${loan.party.code} - ${loan.party.name}`}
            </Descriptions.Item>
            <Descriptions.Item label="Date">
              {formatDate(loan.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Cash/bank account">
              {cashAccountNameById.get(loan.cash_account_id) ??
                `#${loan.cash_account_id}`}
            </Descriptions.Item>
            <Descriptions.Item label="Amount (Rs)">
              {formatMoney(loan.amount)}
            </Descriptions.Item>
            <Descriptions.Item
              label={
                loan.direction === 'given' ? 'Recovered (Rs)' : 'Repaid (Rs)'
              }
            >
              {formatMoney(loan.repaid)}
            </Descriptions.Item>
            {loan.direction === 'given' && (
              <Descriptions.Item label="Written off (Rs)">
                {formatMoney(loan.written_off)}
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Outstanding (Rs)">
              {formatMoney(loan.outstanding)}
            </Descriptions.Item>
            <Descriptions.Item label="Expected repayment date">
              {formatDate(loan.expected_repayment_date)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <LoanStatusTags loan={loan} />
            </Descriptions.Item>
            <Descriptions.Item label="Remarks">
              {loan.remarks || '-'}
            </Descriptions.Item>
            {loan.status === 'cancelled' && (
              <Descriptions.Item label="Cancel reason">
                {loan.cancel_reason || '-'}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Typography.Title
            level={5}
            style={{ marginTop: 0, marginBottom: 12 }}
          >
            {loan.direction === 'given' ? 'Recoveries' : 'Repayments'}
          </Typography.Title>

          <Table<LoanRepayment>
            rowKey="id"
            columns={repaymentColumns}
            dataSource={loan.repayments ?? []}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText:
                loan.direction === 'given'
                  ? 'No recoveries recorded'
                  : 'No repayments recorded',
            }}
          />
        </>
      )}
    </Drawer>
  );
}
