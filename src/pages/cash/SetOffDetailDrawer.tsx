import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Drawer,
  Spin,
  Typography,
} from 'antd';
import { parseApiError } from '../../api/errors';
import { useSetOff } from '../../api/setoffs';
import { formatDate, formatMoney } from '../../utils/format';
import { CashDocStatusTag } from './CashDocStatusTag';

interface Props {
  setOffId: number | null;
  onClose: () => void;
}

export function SetOffDetailDrawer({ setOffId, onClose }: Props) {
  const open = setOffId !== null;
  const query = useSetOff(setOffId, open);
  const setOff = query.data;

  return (
    <Drawer
      title={setOff ? `Credit set-off ${setOff.number}` : 'Credit set-off'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : query.isError || !setOff ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load set-off"
          description={parseApiError(query.error).message}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              loading={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Descriptions column={1} size="small">
          <Descriptions.Item label="Date">
            {formatDate(setOff.date)}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <CashDocStatusTag status={setOff.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Party">
            {`${setOff.party.code} - ${setOff.party.name}`}
          </Descriptions.Item>
          <Descriptions.Item label="Receivable before (Rs)">
            {formatMoney(setOff.receivable_before)}
          </Descriptions.Item>
          <Descriptions.Item label="Payable before (Rs)">
            {formatMoney(setOff.payable_before)}
          </Descriptions.Item>
          <Descriptions.Item label="Set-off amount (Rs)">
            <Typography.Text strong>
              {formatMoney(setOff.amount)}
            </Typography.Text>
          </Descriptions.Item>
          <Descriptions.Item label="Remarks">
            {setOff.remarks || '-'}
          </Descriptions.Item>
          {setOff.status === 'cancelled' && (
            <Descriptions.Item label="Cancel reason">
              {setOff.cancel_reason || '-'}
            </Descriptions.Item>
          )}
        </Descriptions>
      )}
    </Drawer>
  );
}
