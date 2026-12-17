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
import { useAllPartners } from '../../api/partners';
import {
  PARTNER_TX_TYPE_LABELS,
  useCreatePartnerTransaction,
  type PartnerTransactionType,
} from '../../api/partnerTransactions';
import { validateAmount } from '../cash/TransferFormDrawer';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

interface FormValues {
  date: Dayjs;
  partner_id?: number;
  type?: PartnerTransactionType;
  amount: string;
  cash_account_id?: number;
  remarks?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const TYPE_OPTIONS = (
  Object.keys(PARTNER_TX_TYPE_LABELS) as PartnerTransactionType[]
).map((value) => ({ value, label: PARTNER_TX_TYPE_LABELS[value] }));

export function TransactionFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const partners = useAllPartners();
  const cashAccounts = useCashAccounts();
  const mutation = useCreatePartnerTransaction();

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
      await mutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        partner_id: values.partner_id as number,
        type: values.type as PartnerTransactionType,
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
          'partner_id',
          'type',
          'amount',
          'cash_account_id',
          'remarks',
        ]),
      );
    }
  };

  return (
    <Drawer
      title="New transaction"
      placement="right"
      width={520}
      open={open}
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
            Save transaction
          </Button>
        </div>
      }
    >
      {formError && (
        <Alert type="error" showIcon style={{ marginBottom: 16 }} title={formError} />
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
          name="partner_id"
          label="Partner"
          rules={[{ required: true, message: 'Partner is required' }]}
        >
          <Select
            showSearch
            optionFilterProp="label"
            loading={partners.isPending}
            placeholder="Select partner"
            notFoundContent="No partners found"
            options={(partners.data ?? [])
              .filter((p) => p.is_active)
              .map((p) => ({ value: p.id, label: p.name }))}
          />
        </Form.Item>
        <Form.Item
          name="type"
          label="Type"
          rules={[{ required: true, message: 'Type is required' }]}
        >
          <Select placeholder="Select type" options={TYPE_OPTIONS} />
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
          label="Cash or bank account"
          rules={[{ required: true, message: 'Account is required' }]}
        >
          <Select
            showSearch
            optionFilterProp="label"
            loading={cashAccounts.isPending}
            placeholder="Select account"
            notFoundContent="No accounts found"
            options={(cashAccounts.data ?? []).map((a) => ({
              value: a.account.id,
              label: a.bank_name ? `${a.name} (${a.bank_name})` : a.name,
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
