import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import {
  useCancelPartnerTransaction,
  type PartnerTransaction,
} from '../../api/partnerTransactions';

interface Props {
  transaction: PartnerTransaction | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelPartnerTransactionModal({
  transaction,
  onClose,
  onCancelled,
}: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelPartnerTransaction();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [transaction, form]);

  const handleOk = async () => {
    if (!transaction) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: transaction.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={transaction ? `Cancel ${transaction.number}` : 'Cancel'}
      open={transaction !== null}
      okText="Cancel transaction"
      cancelText="Keep transaction"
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
