import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal, Typography } from 'antd';
import { useReopenPeriod, type ClosingPeriod } from '../../api/closing';
import { parseApiError } from '../../api/errors';

interface Props {
  period: ClosingPeriod | null;
  onClose: () => void;
  onReopened: (period: ClosingPeriod) => void;
}

export function ReopenMonthModal({ period, onClose, onReopened }: Props) {
  const [form] = Form.useForm<{ reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const reopenMutation = useReopenPeriod();

  useEffect(() => {
    form.resetFields();
    setError(null);
  }, [period, form]);

  const handleOk = async () => {
    if (!period) {
      return;
    }
    const { reason } = await form.validateFields();
    setError(null);
    try {
      const updated = await reopenMutation.mutateAsync({
        periodId: period.period_id,
        reason: reason.trim(),
      });
      onReopened(updated);
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={period ? `Re-open month — ${period.name}` : 'Re-open month'}
      open={period !== null}
      okText="Re-open month"
      cancelText="Keep closed"
      okButtonProps={{ loading: reopenMutation.isPending }}
      onOk={() => {
        void handleOk();
      }}
      onCancel={onClose}
      destroyOnHidden
    >
      <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
        Re-opening unlocks the last closed month so entries can be posted or
        corrected.
      </Typography.Paragraph>

      {error ? (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={error}
        />
      ) : null}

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
          <Input.TextArea rows={3} placeholder="Explain why this period is being re-opened" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
