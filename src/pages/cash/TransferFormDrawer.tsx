import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import {
  useCreateCashTransfer,
  type CashTransfer,
} from '../../api/cashTransfers';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';
import { CashAccountSelect } from './CashAccountSelect';

export const AMOUNT_REGEX = /^\d{1,12}(\.\d{1,2})?$/;

export async function validateAmount(value: string | undefined) {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return;
  }
  if (!AMOUNT_REGEX.test(trimmed) || !/[1-9]/.test(trimmed)) {
    throw new Error('Enter an amount above 0 with up to 2 decimal places');
  }
}

interface FormValues {
  date: Dayjs;
  from_cash_account_id?: number;
  to_cash_account_id?: number;
  amount: string;
  remarks?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (transfer: CashTransfer) => void;
}

export function TransferFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const createMutation = useCreateCashTransfer();
  const fromId = Form.useWatch('from_cash_account_id', form);
  const toId = Form.useWatch('to_cash_account_id', form);

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ date: dayjs() });
      setFormError(null);
    }
  }, [open, form]);

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    const remarks = values.remarks?.trim() ?? '';
    try {
      const saved = await createMutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        from_cash_account_id: values.from_cash_account_id as number,
        to_cash_account_id: values.to_cash_account_id as number,
        amount: values.amount.trim(),
        remarks: remarks ? remarks : null,
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'from_cash_account_id',
          'to_cash_account_id',
          'amount',
          'remarks',
        ]),
      );
    }
  };

  return (
    <Drawer
      title="New transfer"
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
            Save transfer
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
          <DatePicker format="DD-MMM-YYYY" allowClear={false} />
        </Form.Item>
        <Form.Item
          name="from_cash_account_id"
          label="From account"
          rules={[{ required: true, message: 'From account is required' }]}
        >
          <CashAccountSelect excludeId={toId} />
        </Form.Item>
        <Form.Item
          name="to_cash_account_id"
          label="To account"
          dependencies={['from_cash_account_id']}
          rules={[
            { required: true, message: 'To account is required' },
            {
              validator: async (_, value: number | undefined) => {
                if (value !== undefined && value === fromId) {
                  throw new Error('From and to accounts must be different');
                }
              },
            },
          ]}
        >
          <CashAccountSelect excludeId={fromId} />
        </Form.Item>
        <Form.Item
          name="amount"
          label="Amount (Rs)"
          rules={[
            { required: true, whitespace: true, message: 'Amount is required' },
            { validator: (_, value: string | undefined) => validateAmount(value) },
          ]}
        >
          <Input inputMode="decimal" />
        </Form.Item>
        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
