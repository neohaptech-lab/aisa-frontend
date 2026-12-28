import { Tag } from 'antd';

export type CashDocStatus = 'posted' | 'cancelled';

interface Props {
  status: CashDocStatus;
}

export function CashDocStatusTag({ status }: Props) {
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
