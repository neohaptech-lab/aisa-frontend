import { Space, Tag } from 'antd';
import dayjs from 'dayjs';
import type { Loan } from '../../api/loans';
import { isPositiveMoney } from '../../utils/moneyValidation';

export function isLoanOverdue(loan: Loan): boolean {
  if (loan.status !== 'posted') {
    return false;
  }
  if (!loan.expected_repayment_date) {
    return false;
  }
  if (!isPositiveMoney(loan.outstanding)) {
    return false;
  }
  const today = dayjs().format('YYYY-MM-DD');
  return loan.expected_repayment_date < today;
}

export function LoanStatusTags({ loan }: { loan: Loan }) {
  const overdue = isLoanOverdue(loan);
  const hasWriteOff =
    loan.status === 'posted' && isPositiveMoney(loan.written_off);

  return (
    <Space size={4} wrap>
      {loan.status === 'posted' ? (
        <Tag color="success" style={{ margin: 0 }}>
          Posted
        </Tag>
      ) : (
        <Tag color="default" style={{ margin: 0 }}>
          Cancelled
        </Tag>
      )}
      {hasWriteOff && (
        <Tag color="warning" style={{ margin: 0 }}>
          Written off
        </Tag>
      )}
      {overdue && (
        <Tag color="error" style={{ margin: 0 }}>
          Overdue
        </Tag>
      )}
    </Space>
  );
}
