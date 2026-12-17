import { Alert, Button, Descriptions, Drawer, Spin, Tag } from 'antd';
import { useDonation } from '../../api/donations';
import { parseApiError } from '../../api/errors';
import { formatDate, formatMoney } from '../../utils/format';

interface DonationDetailDrawerProps {
  donationId: number | null;
  cashAccountNames: ReadonlyMap<number, string>;
  onClose: () => void;
}

function formatDonationSource(source: string): string {
  const cleaned = source.replace(/_/g, ' ').trim();
  if (!cleaned) {
    return '-';
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function DonationDetailDrawer({
  donationId,
  cashAccountNames,
  onClose,
}: DonationDetailDrawerProps) {
  const open = donationId !== null;
  const query = useDonation(donationId, open);
  const donation = query.data;

  return (
    <Drawer
      title={donation ? `Donation ${donation.number}` : 'Donation details'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
    >
      {query.isPending ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            paddingTop: 32,
            paddingBottom: 32,
          }}
        >
          <Spin />
        </div>
      ) : query.isError || !donation ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load donation"
          description={parseApiError(query.error).message}
          action={
            <Button
              size="small"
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
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Number">
            {donation.number}
          </Descriptions.Item>
          <Descriptions.Item label="Date">
            {formatDate(donation.date)}
          </Descriptions.Item>
          <Descriptions.Item label="Amount (Rs)">
            {formatMoney(donation.amount)}
          </Descriptions.Item>
          <Descriptions.Item label="Recipient or purpose">
            {donation.recipient ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Cash or bank account">
            {donation.cash_account?.name ??
              cashAccountNames.get(donation.cash_account_id) ??
              '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Source">
            {formatDonationSource(donation.source)}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            {donation.status === 'posted' ? (
              <Tag color="success">Posted</Tag>
            ) : (
              <Tag color="default">Cancelled</Tag>
            )}
          </Descriptions.Item>
          {donation.cancel_reason && (
            <Descriptions.Item label="Cancel reason">
              {donation.cancel_reason}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Remarks">
            {donation.remarks ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Created by">
            {donation.created_by?.full_name ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Created at">
            {formatDate(donation.created_at, { withTime: true })}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}
