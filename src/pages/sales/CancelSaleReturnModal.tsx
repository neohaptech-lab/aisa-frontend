import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import {
  useCancelSaleReturn,
  type SaleReturn,
} from '../../api/saleReturns';

interface Props {
  saleReturn: SaleReturn | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelSaleReturnModal({
  saleReturn,
  onClose,
  onCancelled,
}: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelSaleReturn();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [saleReturn, form]);

  const handleOk = async () => {
    if (!saleReturn) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({
        id: saleReturn.id,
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
        saleReturn
          ? `Cancel sale return ${saleReturn.number}`
          : 'Cancel sale return'
      }
      open={saleReturn !== null}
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
