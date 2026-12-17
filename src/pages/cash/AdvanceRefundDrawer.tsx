import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useCreateAdvanceRefund, type Advance } from '../../api/advances';
import { formatMoney } from '../../utils/format';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';
import { CashAccountSelect } from './CashAccountSelect';
import { validateAmount } from './TransferFormDrawer';

interface FormValues {
  date: Dayjs;
  amount: string;
  cash_account_id?: number;
  remarks?: string;
}

interface Props {
  advance: Advance | null;
  onClose: () => void;
  onSaved: () => void;
}

export function AdvanceRefundDrawer({ advance, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const mutation = useCreateAdvanceRefund();

  useEffect(() => {
    if (advance) {
      form.resetFields();
      form.setFieldsValue({ date: dayjs() });
      setFormError(null);
    }
  }, [advance, form]);

  const handleFinish = async (values: FormValues) => {
    if (!advance) {
      return;
    }
    setFormError(null);
    const remarks = values.remarks?.trim() ?? '';
    try {
      await mutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        party_id: advance.party_id,
        advance_id: advance.id,
        amount: values.amount.trim(),
        cash_account_id: values.cash_account_id as number,
        remarks: remarks ? remarks : null,
      });
      onSaved();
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
      title={advance ? `Refund advance ${advance.number}` : 'Refund advance'}
      placement="right"
      width={520}
      open={advance !== null}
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
            Save refund
          </Button>
        </div>
      }
    >
      {advance && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          title={`${advance.party.name}: balance Rs ${formatMoney(advance.balance)}`}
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
          <DatePicker format="DD-MMM-YYYY" allowClear={false} />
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
