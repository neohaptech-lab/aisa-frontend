import { useEffect, useState } from 'react';
import { Alert, DatePicker, Form, Input, Modal } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { parseApiError } from '../../api/errors';
import { useReverseJournal, type Journal } from '../../api/journals';

interface Props {
  journal: Journal | null;
  onClose: () => void;
  onReversed: () => void;
}

interface ReverseFormValues {
  reason: string;
  date?: Dayjs | null;
}

export function ReverseJournalModal({ journal, onClose, onReversed }: Props) {
  const [form] = Form.useForm<ReverseFormValues>();
  const [error, setError] = useState<string | null>(null);
  const mutation = useReverseJournal();

  useEffect(() => {
    form.resetFields();
    form.setFieldsValue({ date: dayjs() });
    setError(null);
  }, [journal, form]);

  const handleOk = async () => {
    if (!journal) {
      return;
    }
    const values = await form.validateFields();
    setError(null);
    try {
      await mutation.mutateAsync({
        id: journal.id,
        reason: values.reason.trim(),
        date: values.date ? values.date.format('YYYY-MM-DD') : undefined,
      });
      onReversed();
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title={
        journal ? `Reverse journal ${journal.number}` : 'Reverse journal'
      }
      open={journal !== null}
      okText="Reverse journal"
      cancelText="Keep journal"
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
      <Form<ReverseFormValues> form={form} layout="vertical">
        <Form.Item name="date" label="Reversal date">
          <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="reason"
          label="Reason"
          rules={[
            { required: true, whitespace: true, message: 'Reason is required' },
          ]}
        >
          <Input.TextArea rows={3} placeholder="Enter reversal reason" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
