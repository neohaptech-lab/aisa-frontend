import { Tag } from 'antd';

export function AdjustmentStatusTag({
  status,
}: {
  status: 'posted' | 'cancelled';
}) {
  return status === 'posted' ? (
    <Tag color="success" style={{ margin: 0 }}>
      Posted
    </Tag>
  ) : (
    <Tag color="default" style={{ margin: 0 }}>
      Cancelled
    </Tag>
  );
}
