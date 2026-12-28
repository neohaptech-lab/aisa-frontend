import { Tag } from 'antd';
import type { SaleStatus } from '../../api/sales';

interface Props {
  status: SaleStatus;
}

export function SaleStatusTag({ status }: Props) {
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
