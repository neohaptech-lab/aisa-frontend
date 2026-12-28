import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal } from 'antd';
import { parseApiError } from '../../api/errors';
import { useCancelSetOff, type SetOff } from '../../api/setoffs';

interface Props {
  setOff: SetOff | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelSetOffModal({ setOff, onClose, onCancelled }: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useCancelSetOff();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [setOff, form]);

  const handleOk = async () => {
    if (!setOff) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({ id: setOff.id, reason: reason.trim() });
      onCancelled();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={setOff ? `Cancel set-off ${setOff.number}` : 'Cancel set-off'}
      open={setOff !== null}
      okText="Cancel set-off"
      cancelText="Keep set-off"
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
