import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import {
  useCreateIncome,
  type Income,
  type IncomeReceiptMode,
} from '../../api/incomes';
import { AccountSelect } from '../../components/AccountSelect';
import { PartySelect } from '../../components/PartySelect';
import { validatePositiveMoney } from '../../utils/moneyValidation';
import { CashAccountSelect } from '../cash/CashAccountSelect';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

interface FormValues {
  date: Dayjs;
  account_id?: number;
  amount: string;
  receipt_mode: IncomeReceiptMode;
  cash_account_id?: number;
  party_id?: number;
  remarks?: string;
}

const RECEIPT_MODE_OPTIONS: { value: IncomeReceiptMode; label: string }[] = [
  { value: 'cash', label: 'Received now (cash/bank)' },
  { value: 'party', label: 'Receivable from party' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (income: Income) => void;
}

export function IncomeFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const createMutation = useCreateIncome();

  const receiptMode = Form.useWatch('receipt_mode', form) ?? 'cash';

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        receipt_mode: 'cash',
        remarks: '',
      });
      setFormError(null);
    }
  }, [open, form]);

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    const remarks = values.remarks?.trim() ?? '';
    const isCash = values.receipt_mode === 'cash';
    try {
      const saved = await createMutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        account_id: values.account_id as number,
        amount: values.amount.trim(),
        receipt_mode: values.receipt_mode,
        cash_account_id: isCash ? (values.cash_account_id ?? null) : null,
        party_id: !isCash ? (values.party_id ?? null) : null,
        remarks: remarks ? remarks : null,
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'account_id',
          'amount',
          'receipt_mode',
          'cash_account_id',
          'party_id',
          'remarks',
        ]),
      );
    }
  };

  return (
    <Drawer
      title="New income"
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
            Save income
          </Button>
        </div>
      }
    >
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
          name="account_id"
          label="Income account"
          rules={[{ required: true, message: 'Income account is required' }]}
        >
          <AccountSelect
            accountType="income"
            active={open}
            placeholder="Search and select income account"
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
          name="receipt_mode"
          label="Receipt mode"
          rules={[{ required: true, message: 'Receipt mode is required' }]}
        >
          <Select
            options={RECEIPT_MODE_OPTIONS}
            onChange={() => {
              form.setFieldsValue({
                cash_account_id: undefined,
                party_id: undefined,
              });
            }}
          />
        </Form.Item>

        {receiptMode === 'cash' ? (
          <Form.Item
            name="cash_account_id"
            label="Cash/bank account"
            rules={[
              { required: true, message: 'Cash/bank account is required' },
            ]}
          >
            <CashAccountSelect />
          </Form.Item>
        ) : (
          <Form.Item
            name="party_id"
            label="Party"
            rules={[{ required: true, message: 'Party is required' }]}
          >
            <PartySelect
              active={open}
              placeholder="Search and select receivable party"
            />
          </Form.Item>
        )}

        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
