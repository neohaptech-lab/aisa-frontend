import { useEffect, useState } from 'react';
import { Alert, DatePicker, Form, Input, Modal } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useWriteOffLoan, type Loan } from '../../api/loans';
import { AccountSelect } from '../../components/AccountSelect';
import { formatMoney } from '../../utils/format';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

interface FormValues {
  date: Dayjs;
  account_id?: number;
  reason: string;
}

interface Props {
  loan: Loan | null;
  onClose: () => void;
  onWrittenOff: (loan: Loan) => void;
}

export function WriteOffLoanModal({ loan, onClose, onWrittenOff }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useWriteOffLoan();

  useEffect(() => {
    if (loan) {
      form.resetFields();
      form.setFieldsValue({ date: dayjs(), reason: '' });
      setError(null);
    }
  }, [loan, form]);

  const handleOk = async () => {
    if (!loan) {
      return;
    }
    const values = await form.validateFields();
    setError(null);
    try {
      const saved = await mutation.mutateAsync({
        loan_id: loan.id,
        date: values.date.format('YYYY-MM-DD'),
        account_id: values.account_id as number,
        reason: values.reason.trim(),
      });
      onWrittenOff(saved);
      onClose();
    } catch (err) {
      setError(
        applyApiFieldErrors(form, err, ['date', 'account_id', 'reason']),
      );
    }
  };

  return (
    <Modal
      title={loan ? `Write off loan ${loan.number}` : 'Write off loan'}
      open={loan !== null}
      okText="Write off loan"
      cancelText="Cancel"
      okButtonProps={{ danger: true, loading: mutation.isPending }}
      onOk={() => {
        void handleOk();
      }}
      onCancel={onClose}
      destroyOnHidden
    >
      {loan && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title={`Write off remaining balance of Rs ${formatMoney(loan.outstanding)} for ${loan.party.name}`}
        />
      )}

      {error && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={error}
        />
      )}

      <Form<FormValues> form={form} layout="vertical">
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
          label="Expense account"
          rules={[{ required: true, message: 'Expense account is required' }]}
        >
          <AccountSelect
            accountType="expense"
            active={loan !== null}
            placeholder="Select write-off expense account"
          />
        </Form.Item>

        <Form.Item
          name="reason"
          label="Reason"
          rules={[
            { required: true, whitespace: true, message: 'Reason is required' },
          ]}
        >
          <Input.TextArea rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
