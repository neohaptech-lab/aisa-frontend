import { useState } from 'react';
import { LockOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Modal,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  useAnnualClosingPreview,
  useCloseFiscalYear,
  type AnnualClosingPartnerDistribution,
} from '../../api/closing';
import { parseApiError } from '../../api/errors';
import type { FiscalYear } from '../../api/fiscalYears';
import { formatDate, formatMoney } from '../../utils/format';

interface Props {
  fiscalYear: FiscalYear;
  onClosed: () => void;
}

const distributionColumns: ColumnsType<AnnualClosingPartnerDistribution> = [
  {
    title: 'Partner',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Share (%)',
    dataIndex: 'share_percent',
    key: 'share_percent',
    align: 'right',
    width: 120,
  },
  {
    title: 'Profit/loss share (Rs)',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    width: 180,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Drawings closed (Rs)',
    dataIndex: 'drawings_closed',
    key: 'drawings_closed',
    align: 'right',
    width: 180,
    render: (value: string) => formatMoney(value),
  },
];

export function AnnualClosingTab({ fiscalYear, onClosed }: Props) {
  const { token } = theme.useToken();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [closeError, setCloseError] = useState<string | null>(null);

  const previewQuery = useAnnualClosingPreview(fiscalYear.id);
  const closeYearMutation = useCloseFiscalYear();

  const handleConfirmClose = async () => {
    setCloseError(null);
    try {
      await closeYearMutation.mutateAsync({
        fiscalYearId: fiscalYear.id,
        confirm: true,
        donation_amount: previewQuery.data?.donation?.amount ?? '0.00',
      });
      setConfirmOpen(false);
      onClosed();
    } catch (err) {
      setCloseError(parseApiError(err).message);
    }
  };

  if (previewQuery.isPending) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (previewQuery.isError || !previewQuery.data) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load annual closing preview"
        description={parseApiError(previewQuery.error).message}
        action={
          <Button
            icon={<ReloadOutlined />}
            loading={previewQuery.isFetching}
            onClick={() => {
              void previewQuery.refetch();
            }}
          >
            Retry
          </Button>
        }
      />
    );
  }

  const preview = previewQuery.data;
  const isYearClosed = fiscalYear.status === 'closed';

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      {!preview.can_close && preview.blocking_reason ? (
        <Alert
          type="warning"
          showIcon
          title="Annual closing is not ready"
          description={preview.blocking_reason}
        />
      ) : null}

      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            marginBottom: 16,
            flexWrap: 'wrap',
          }}
        >
          <Space size={12} align="center">
            <Typography.Title level={4} style={{ margin: 0, fontSize: 16 }}>
              {fiscalYear.name}
            </Typography.Title>
            {fiscalYear.status === 'open' ? (
              <Tag color="success">Open</Tag>
            ) : fiscalYear.status === 'closing' ? (
              <Tag color="warning">Closing</Tag>
            ) : (
              <Tag color="default">Closed</Tag>
            )}
          </Space>

          <Button
            type="primary"
            icon={<LockOutlined />}
            disabled={!preview.can_close || isYearClosed}
            onClick={() => {
              setCloseError(null);
              setConfirmOpen(true);
            }}
          >
            Close fiscal year
          </Button>
        </div>

        <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
          <Descriptions.Item label="Period">
            {formatDate(fiscalYear.start_date)} – {formatDate(fiscalYear.end_date)}
          </Descriptions.Item>
          <Descriptions.Item label="Net profit">
            {formatMoney(preview.net_profit, { prefix: true })}
          </Descriptions.Item>
          <Descriptions.Item label="Donation">
            {preview.donation
              ? `${formatMoney(preview.donation.amount, { prefix: true })} (${preview.donation.rule_percent}%)`
              : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Distributable profit">
            {formatMoney(preview.distributable_profit, { prefix: true })}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card
        title="Partner profit/loss distribution"
        style={{ borderColor: token.colorBorderSecondary }}
      >
        <Table<AnnualClosingPartnerDistribution>
          rowKey="partner_id"
          columns={distributionColumns}
          dataSource={preview.partner_distribution}
          pagination={false}
          locale={{ emptyText: 'No partner distribution rows returned.' }}
        />
      </Card>

      <Modal
        title={`Close fiscal year — ${fiscalYear.name}`}
        open={confirmOpen}
        okText="Close fiscal year"
        cancelText="Cancel"
        okButtonProps={{
          danger: true,
          loading: closeYearMutation.isPending,
        }}
        onOk={() => {
          void handleConfirmClose();
        }}
        onCancel={() => setConfirmOpen(false)}
        destroyOnHidden
      >
        {closeError ? (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            title={closeError}
          />
        ) : null}

        <Typography.Paragraph style={{ marginBottom: 8 }}>
          Are you sure you want to close <strong>{fiscalYear.name}</strong>?
          The system will take a backup and lock the fiscal year.
        </Typography.Paragraph>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
          Distributable profit:{' '}
          <strong>
            {formatMoney(preview.distributable_profit, { prefix: true })}
          </strong>
        </Typography.Paragraph>
      </Modal>
    </Space>
  );
}
