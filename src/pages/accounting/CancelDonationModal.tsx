import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { useCancelDonation, type Donation } from '../../api/donations';
import { parseApiError } from '../../api/errors';

interface CancelDonationModalProps {
  donation: Donation | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelDonationModal({
  donation,
  onClose,
  onCancelled,
}: CancelDonationModalProps) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelDonation();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [donation, form]);

  const handleOk = async () => {
    if (!donation) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: donation.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={donation ? `Cancel ${donation.number}` : 'Cancel donation'}
      open={donation !== null}
      okText="Cancel donation"
      cancelText="Keep donation"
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
            {
              required: true,
              whitespace: true,
              message: 'Reason is required',
            },
          ]}
        >
          <Input.TextArea rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
