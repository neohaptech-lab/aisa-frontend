import { Tag } from 'antd';
import type { PurchaseStatus } from '../../api/purchases';

interface Props {
  status: PurchaseStatus;
}

export function PurchaseStatusTag({ status }: Props) {
  return status === 'posted' ? (
    <Tag color="success" style={{ margin: 0 }}>
      Posted
    </Tag>
  ) : (
    <Tag color="error" style={{ margin: 0 }}>
      Cancelled
    </Tag>
  );
}
