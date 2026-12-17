import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import {
  useCancelStockAdjustment,
  type StockAdjustment,
} from '../../api/stockAdjustments';
import { parseApiError } from '../../api/errors';

interface Props {
  adjustment: StockAdjustment | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelAdjustmentModal({
  adjustment,
  onClose,
  onCancelled,
}: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelStockAdjustment();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [adjustment, form]);

  const handleOk = async () => {
    if (!adjustment) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: adjustment.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={adjustment ? `Cancel adjustment ${adjustment.number}` : 'Cancel'}
      open={adjustment !== null}
      okText="Cancel adjustment"
      cancelText="Keep adjustment"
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
