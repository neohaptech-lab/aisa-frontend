import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import { useCancelPurchase, type Purchase } from '../../api/purchases';

interface Props {
  purchase: Purchase | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelPurchaseModal({
  purchase,
  onClose,
  onCancelled,
}: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelPurchase();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [purchase, form]);

  const handleOk = async () => {
    if (!purchase) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: purchase.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={purchase ? `Cancel purchase ${purchase.number}` : 'Cancel purchase'}
      open={purchase !== null}
      okText="Cancel purchase"
      cancelText="Keep purchase"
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
