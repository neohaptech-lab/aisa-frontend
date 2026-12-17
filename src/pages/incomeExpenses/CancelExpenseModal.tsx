import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import { useCancelExpense, type Expense } from '../../api/expenses';

interface Props {
  expense: Expense | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelExpenseModal({ expense, onClose, onCancelled }: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelExpense();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [expense, form]);

  const handleOk = async () => {
    if (!expense) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: expense.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={
        expense ? `Cancel expense ${expense.number}` : 'Cancel expense'
      }
      open={expense !== null}
      okText="Cancel expense"
      cancelText="Keep expense"
      okButtonProps={{ danger: true, loading: mutation.isPending }}
      onOk={() => {
        void handleOk();
      }}
      onCancel={onClose}
      destroyOnHidden
    >
      {error && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={error}
        />
      )}
      <Form form={form} layout="vertical">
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
