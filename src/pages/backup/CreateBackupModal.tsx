import { useEffect, useState } from 'react';
import { Alert, Form, Input, Modal, Typography } from 'antd';
import { useCreateBackup, type BackupRecord } from '../../api/backups';
import { parseApiError } from '../../api/errors';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (backup: BackupRecord) => void;
}

export function CreateBackupModal({ open, onClose, onCreated }: Props) {
  const [form] = Form.useForm<{ remarks?: string }>();
  const [error, setError] = useState<string | null>(null);
  const createMutation = useCreateBackup();

  useEffect(() => {
    if (open) {
      form.resetFields();
      setError(null);
    }
  }, [open, form]);

  const handleOk = async () => {
    const values = await form.validateFields();
    const remarks = values.remarks?.trim() || null;
    setError(null);
    try {
      const created = await createMutation.mutateAsync({ remarks });
      onCreated(created);
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title="Create backup"
      open={open}
      okText="Create backup"
      cancelText="Cancel"
      okButtonProps={{ loading: createMutation.isPending }}
      onOk={() => {
        void handleOk();
      }}
      onCancel={onClose}
      destroyOnHidden
    >
      <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
        Create a manual database backup snapshot now.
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
        <Form.Item name="remarks" label="Remarks (optional)">
          <Input.TextArea
            rows={2}
            placeholder="e.g. Before stock count or month-end closing"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
