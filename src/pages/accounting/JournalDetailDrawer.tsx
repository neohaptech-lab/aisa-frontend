import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Divider,
  Drawer,
  Spin,
  Table,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import { useJournal, type JournalLine } from '../../api/journals';
import { formatDate, formatMoney } from '../../utils/format';
import { JournalStatusTag } from './JournalStatusTag';

const lineColumns: ColumnsType<JournalLine> = [
  {
    title: '#',
    dataIndex: 'line_no',
    key: 'line_no',
    width: 56,
  },
  {
    title: 'Account',
    key: 'account',
    render: (_, line) => `${line.account.code} - ${line.account.name}`,
  },
  {
    title: 'Party',
    key: 'party',
    render: (_, line) =>
      line.party ? `${line.party.code} - ${line.party.name}` : '-',
  },
  {
    title: 'Description',
    dataIndex: 'remarks',
    key: 'remarks',
    render: (value: string | null) => value || '-',
  },
  {
    title: 'Debit (Rs)',
    dataIndex: 'debit',
    key: 'debit',
    align: 'right',
    width: 130,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Credit (Rs)',
    dataIndex: 'credit',
    key: 'credit',
    align: 'right',
    width: 130,
    render: (value: string) => formatMoney(value),
  },
];

interface Props {
  journalId: number | null;
  onClose: () => void;
}

export function JournalDetailDrawer({ journalId, onClose }: Props) {
  const open = journalId !== null;
  const query = useJournal(journalId, open);
  const journal = query.data;

  return (
    <Drawer
      title={journal ? `Journal ${journal.number}` : 'Journal voucher'}
      placement="right"
      size="large"
      width={760}
      open={open}
      onClose={onClose}
      destroyOnHidden
    >
      {query.isPending ? (
        <div style={{ padding: 32, textAlign: 'center' }}>
          <Spin />
        </div>
      ) : query.isError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load journal voucher"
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
      ) : journal ? (
        <>
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, sm: 2 }}
            style={{ marginBottom: 16 }}
          >
            <Descriptions.Item label="Voucher number">
              {journal.number}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <JournalStatusTag status={journal.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Date">
              {formatDate(journal.date)}
            </Descriptions.Item>
            <Descriptions.Item label="Ref no.">
              {journal.ref_no || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Source">
              {journal.source_ref
                ? `${journal.source} (${journal.source_ref})`
                : journal.source}
            </Descriptions.Item>
            <Descriptions.Item label="Created by">
              {journal.created_by?.full_name || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Narration" span={2}>
              {journal.narration}
            </Descriptions.Item>
            {journal.approved_at && (
              <Descriptions.Item label="Approved at" span={2}>
                {formatDate(journal.approved_at, true)}
              </Descriptions.Item>
            )}
            {journal.status === 'cancelled' && journal.cancel_reason && (
              <Descriptions.Item label="Cancellation reason" span={2}>
                {journal.cancel_reason}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Divider titlePlacement="left" style={{ marginTop: 8 }}>
            <Typography.Text strong>Journal lines</Typography.Text>
          </Divider>

          <Table<JournalLine>
            rowKey="id"
            size="small"
            pagination={false}
            columns={lineColumns}
            dataSource={journal.lines}
            scroll={{ x: 'max-content' }}
            summary={() => (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={4}>
                  <Typography.Text strong>Total</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">
                  <Typography.Text strong>
                    {formatMoney(journal.total_debit, true)}
                  </Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <Typography.Text strong>
                    {formatMoney(journal.total_credit, true)}
                  </Typography.Text>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />
        </>
      ) : null}
    </Drawer>
  );
}
