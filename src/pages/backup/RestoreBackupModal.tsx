import { useEffect, useState } from 'react';
import { Alert, Modal, Typography } from 'antd';
import { useRestoreBackup, type BackupRecord } from '../../api/backups';
import { parseApiError } from '../../api/errors';
import { formatDate } from '../../utils/format';

interface Props {
  backup: BackupRecord | null;
  onClose: () => void;
  onRestored: (backup: BackupRecord) => void;
}

export function RestoreBackupModal({ backup, onClose, onRestored }: Props) {
  const [error, setError] = useState<string | null>(null);
  const restoreMutation = useRestoreBackup();

  useEffect(() => {
    setError(null);
  }, [backup]);

  const handleOk = async () => {
    if (!backup) {
      return;
    }
    setError(null);
    try {
      await restoreMutation.mutateAsync(backup.id);
      onRestored(backup);
      onClose();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <Modal
      title="Restore backup"
      open={backup !== null}
      okText="Restore backup"
      cancelText="Cancel"
      okButtonProps={{
        danger: true,
        loading: restoreMutation.isPending,
      }}
      onOk={() => {
        void handleOk();
      }}
      onCancel={onClose}
      destroyOnHidden
    >
      {error ? (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={error}
        />
      ) : null}

      <Alert
        type="warning"
        showIcon
        style={{ marginBottom: 16 }}
        title="This action overwrites current data"
        description="Restoring a backup replaces the current database state with the selected snapshot. Any changes made after this backup will be lost."
      />

      {backup ? (
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          Restore from <strong>{backup.file_name}</strong> (created{' '}
          {formatDate(backup.created_at, { withTime: true })})?
        </Typography.Paragraph>
      ) : null}
    </Modal>
  );
}
