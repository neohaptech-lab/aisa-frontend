import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import {
  useCreateLoan,
  type Loan,
  type LoanDirection,
} from '../../api/loans';
import { PartySelect } from '../../components/PartySelect';
import { validatePositiveMoney } from '../../utils/moneyValidation';
import { CashAccountSelect } from '../cash/CashAccountSelect';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

interface FormValues {
  date: Dayjs;
  party_id?: number;
  amount: string;
  cash_account_id?: number;
  expected_repayment_date?: Dayjs | null;
  remarks?: string;
}

interface Props {
  open: boolean;
  direction: LoanDirection;
  onClose: () => void;
  onSaved: (loan: Loan) => void;
}

export function LoanFormDrawer({ open, direction, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const createMutation = useCreateLoan();

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        expected_repayment_date: null,
        remarks: '',
      });
      setFormError(null);
    }
  }, [open, direction, form]);

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    const remarks = values.remarks?.trim() ?? '';
    try {
      const saved = await createMutation.mutateAsync({
        direction,
        date: values.date.format('YYYY-MM-DD'),
        party_id: values.party_id as number,
        amount: values.amount.trim(),
        cash_account_id: values.cash_account_id as number,
        expected_repayment_date: values.expected_repayment_date
          ? values.expected_repayment_date.format('YYYY-MM-DD')
          : null,
        remarks: remarks ? remarks : null,
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'party_id',
          'amount',
          'cash_account_id',
          'expected_repayment_date',
          'remarks',
        ]),
      );
    }
  };

  return (
    <Drawer
      title="New loan"
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={createMutation.isPending}
            onClick={() => form.submit()}
          >
            Save loan
          </Button>
        </div>
      }
    >
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        title={
          direction === 'given'
            ? 'Recording a loan given to a person'
            : 'Recording a loan taken from a person'
        }
      />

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
          name="party_id"
          label="Person"
          rules={[{ required: true, message: 'Person is required' }]}
        >
          <PartySelect
            loanPartyOnly
            active={open}
            placeholder="Search and select loan party"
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

        <Form.Item
          name="expected_repayment_date"
          label="Expected repayment date"
        >
          <DatePicker
            format="DD-MMM-YYYY"
            allowClear
            style={{ width: '100%' }}
          />
        </Form.Item>

        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
