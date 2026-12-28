import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import { useCancelPayment, type Payment } from '../../api/payments';

interface Props {
  payment: Payment | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelPaymentModal({ payment, onClose, onCancelled }: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelPayment();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [payment, form]);

  const handleOk = async () => {
    if (!payment) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: payment.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={payment ? `Cancel payment ${payment.number}` : 'Cancel payment'}
      open={payment !== null}
      okText="Cancel payment"
      cancelText="Keep payment"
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
          <Input.TextArea rows={3} placeholder="Enter cancellation reason" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
