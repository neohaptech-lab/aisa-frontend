import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import { useCancelLoan, type Loan } from '../../api/loans';

interface Props {
  loan: Loan | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelLoanModal({ loan, onClose, onCancelled }: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelLoan();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [loan, form]);

  const handleOk = async () => {
    if (!loan) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: loan.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={loan ? `Cancel loan ${loan.number}` : 'Cancel loan'}
      open={loan !== null}
      okText="Cancel loan"
      cancelText="Keep loan"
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
