import { Tag } from 'antd';
import type { StockCountStatus } from '../../api/stockCounts';

export function StockCountStatusTag({ status }: { status: StockCountStatus }) {
  return status === 'confirmed' ? (
    <Tag color="success" style={{ margin: 0 }}>
      Confirmed
    </Tag>
  ) : (
    <Tag color="warning" style={{ margin: 0 }}>
      Counting
    </Tag>
  );
}
