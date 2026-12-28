import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import {
  useCancelPurchaseReturn,
  type PurchaseReturn,
} from '../../api/purchaseReturns';

interface Props {
  purchaseReturn: PurchaseReturn | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelPurchaseReturnModal({
  purchaseReturn,
  onClose,
  onCancelled,
}: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelPurchaseReturn();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [purchaseReturn, form]);

  const handleOk = async () => {
    if (!purchaseReturn) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({
        id: purchaseReturn.id,
        reason: reason.trim(),
      });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={
        purchaseReturn
          ? `Cancel purchase return ${purchaseReturn.number}`
          : 'Cancel purchase return'
      }
      open={purchaseReturn !== null}
      okText="Cancel return"
      cancelText="Keep return"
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
