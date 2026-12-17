import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  Select,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useCashAccounts } from '../../api/cash';
import { useCreateDonation, type Donation } from '../../api/donations';
import {
  applyFormApiErrors,
  toOptionalText,
  validateMoneyString,
} from './formErrors';

interface DonationFormValues {
  date: Dayjs;
  amount: string;
  recipient?: string;
  cash_account_id?: number;
  remarks?: string;
}

interface DonationFormDrawerProps {
  open: boolean;
  onClose: () => void;
  onSaved: (donation: Donation) => void;
}

const FORM_FIELDS = [
  'date',
  'amount',
  'recipient',
  'cash_account_id',
  'remarks',
] as const;

export function DonationFormDrawer({
  open,
  onClose,
  onSaved,
}: DonationFormDrawerProps) {
  const [form] = Form.useForm<DonationFormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const cashAccounts = useCashAccounts();
  const createMutation = useCreateDonation();

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        amount: '',
        recipient: '',
        cash_account_id: undefined,
        remarks: '',
      });
      setFormError(null);
    }
  }, [open, form]);

  const handleFinish = async (values: DonationFormValues) => {
    setFormError(null);
    try {
      const saved = await createMutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        amount: values.amount.trim(),
        recipient: toOptionalText(values.recipient),
        cash_account_id: values.cash_account_id as number,
        remarks: toOptionalText(values.remarks),
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(applyFormApiErrors(form, error, FORM_FIELDS));
    }
  };

  return (
    <Drawer
      title="New donation"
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
            Save donation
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

      <Form<DonationFormValues>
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
                validateMoneyString(value, {
                  allowZero: false,
                  allowNegative: false,
                }),
            },
          ]}
        >
          <Input inputMode="decimal" />
        </Form.Item>

        <Form.Item name="recipient" label="Recipient or purpose">
          <Input />
        </Form.Item>

        <Form.Item
          name="cash_account_id"
          label="Cash or bank account"
          rules={[{ required: true, message: 'Cash or bank account is required' }]}
        >
          <Select
            showSearch
            optionFilterProp="label"
            loading={cashAccounts.isPending}
            placeholder="Select cash or bank account"
            notFoundContent="No cash or bank accounts found"
            options={(cashAccounts.data ?? []).map((account) => ({
              value: account.id,
              label: account.bank_name
                ? `${account.name} (${account.bank_name})`
                : account.name,
            }))}
          />
        </Form.Item>

        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
