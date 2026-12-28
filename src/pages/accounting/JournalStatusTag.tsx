import { Tag } from 'antd';
import type { JournalStatus } from '../../api/journals';

interface Props {
  status: JournalStatus;
}

const STATUS_CONFIG: Record<
  JournalStatus,
  { color: 'success' | 'error' | 'warning'; label: string }
> = {
  posted: { color: 'success', label: 'Posted' },
  cancelled: { color: 'error', label: 'Cancelled' },
  pending_approval: { color: 'warning', label: 'Pending approval' },
};

export function JournalStatusTag({ status }: Props) {
  const config = STATUS_CONFIG[status] ?? {
    color: 'default',
    label: status,
  };
  return (
    <Tag color={config.color} style={{ margin: 0 }}>
      {config.label}
    </Tag>
  );
}
