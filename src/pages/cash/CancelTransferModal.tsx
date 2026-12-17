import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import {
  useCancelCashTransfer,
  type CashTransfer,
} from '../../api/cashTransfers';

interface Props {
  transfer: CashTransfer | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelTransferModal({ transfer, onClose, onCancelled }: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelCashTransfer();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [transfer, form]);

  const handleOk = async () => {
    if (!transfer) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: transfer.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={transfer ? `Cancel transfer ${transfer.number}` : 'Cancel'}
      open={transfer !== null}
      okText="Cancel transfer"
      cancelText="Keep transfer"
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
