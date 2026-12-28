import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import { useCancelReceipt, type Receipt } from '../../api/receipts';

interface Props {
  receipt: Receipt | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelReceiptModal({ receipt, onClose, onCancelled }: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelReceipt();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [receipt, form]);

  const handleOk = async () => {
    if (!receipt) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: receipt.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={receipt ? `Cancel receipt ${receipt.number}` : 'Cancel receipt'}
      open={receipt !== null}
      okText="Cancel receipt"
      cancelText="Keep receipt"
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
