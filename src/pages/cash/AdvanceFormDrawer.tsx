import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useCreateAdvance, type Advance } from '../../api/advances';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';
import { CashAccountSelect } from './CashAccountSelect';
import { CustomerSelect } from './CustomerSelect';
import { validateAmount } from './TransferFormDrawer';

interface FormValues {
  date: Dayjs;
  party_id?: number;
  amount: string;
  cash_account_id?: number;
  remarks?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (advance: Advance) => void;
}

export function AdvanceFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const createMutation = useCreateAdvance();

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
        party_id: values.party_id as number,
        kind: 'received',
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
          'party_id',
          'amount',
          'cash_account_id',
          'remarks',
        ]),
      );
    }
  };

  return (
    <Drawer
      title="Record advance"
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
            Save advance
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
          name="party_id"
          label="Customer"
          rules={[{ required: true, message: 'Customer is required' }]}
        >
          <CustomerSelect active={open} />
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
        <Form.Item
          name="cash_account_id"
          label="Cash/bank account"
          rules={[{ required: true, message: 'Account is required' }]}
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
