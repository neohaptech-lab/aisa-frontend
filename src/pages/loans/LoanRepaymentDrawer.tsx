import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import {
  useCreateLoanRepayment,
  type Loan,
  type LoanRepayment,
} from '../../api/loans';
import { formatMoney } from '../../utils/format';
import { validatePositiveMoney } from '../../utils/moneyValidation';
import { CashAccountSelect } from '../cash/CashAccountSelect';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

interface FormValues {
  date: Dayjs;
  amount: string;
  cash_account_id?: number;
  remarks?: string;
}

interface Props {
  loan: Loan | null;
  onClose: () => void;
  onSaved: (repayment: LoanRepayment) => void;
}

export function LoanRepaymentDrawer({ loan, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const mutation = useCreateLoanRepayment();

  const isRecovery = loan?.direction !== 'taken';
  const drawerTitle = loan
    ? isRecovery
      ? `Record recovery for ${loan.number}`
      : `Record repayment for ${loan.number}`
    : 'Record repayment';

  useEffect(() => {
    if (loan) {
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        amount: loan.outstanding,
        remarks: '',
      });
      setFormError(null);
    }
  }, [loan, form]);

  const handleFinish = async (values: FormValues) => {
    if (!loan) {
      return;
    }
    setFormError(null);
    const remarks = values.remarks?.trim() ?? '';
    try {
      const saved = await mutation.mutateAsync({
        loan_id: loan.id,
        date: values.date.format('YYYY-MM-DD'),
        amount: values.amount.trim(),
        cash_account_id: values.cash_account_id as number,
        remarks: remarks ? remarks : null,
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'amount',
          'cash_account_id',
          'remarks',
        ]),
      );
    }
  };

  return (
    <Drawer
      title={drawerTitle}
      placement="right"
      width={520}
      open={loan !== null}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={mutation.isPending}
            onClick={() => form.submit()}
          >
            {isRecovery ? 'Save recovery' : 'Save repayment'}
          </Button>
        </div>
      }
    >
      {loan && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          title={`${loan.party.name}: outstanding Rs ${formatMoney(loan.outstanding)}`}
        />
      )}

      {formError && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={formError}
        />
      )}

      <Form<FormValues>
        form={form}
        layout="vertical"
        onFinish={(values) => {
          void handleFinish(values);
        }}
      >
        <Form.Item
          name="date"
          label="Date"
          rules={[{ required: true, message: 'Date is required' }]}
        >
          <DatePicker
            format="DD-MMM-YYYY"
            allowClear={false}
            style={{ width: '100%' }}
          />
        </Form.Item>

        <Form.Item
          name="amount"
          label="Amount (Rs)"
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Amount is required',
            },
            {
              validator: (_, value: string | undefined) =>
                validatePositiveMoney(value),
            },
          ]}
        >
          <Input inputMode="decimal" />
        </Form.Item>

        <Form.Item
          name="cash_account_id"
          label="Cash/bank account"
          rules={[{ required: true, message: 'Cash/bank account is required' }]}
        >
          <CashAccountSelect />
        </Form.Item>

        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
