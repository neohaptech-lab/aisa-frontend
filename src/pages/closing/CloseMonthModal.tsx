import { useEffect, useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, List, Modal, Skeleton, Space, Tag, Typography } from 'antd';
import {
  useClosePeriod,
  usePeriodChecklist,
  type ClosingCheckItem,
  type ClosingPeriod,
} from '../../api/closing';
import { parseApiError } from '../../api/errors';
import { formatDate } from '../../utils/format';

interface Props {
  period: ClosingPeriod | null;
  onClose: () => void;
  onClosed: (closedPeriod: ClosingPeriod) => void;
}

function renderCheckTitle(check: ClosingCheckItem): string {
  return check.code.replace(/_/g, ' ');
}

export function CloseMonthModal({ period, onClose, onClosed }: Props) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const checklistQuery = usePeriodChecklist(
    period?.period_id ?? null,
    period !== null,
  );
  const closeMutation = useClosePeriod();

  useEffect(() => {
    setSubmitError(null);
  }, [period]);

  const handleConfirmClose = async () => {
    if (!period) {
      return;
    }
    setSubmitError(null);
    try {
      const result = await closeMutation.mutateAsync(period.period_id);
      onClosed(result);
      onClose();
    } catch (err) {
      const parsed = parseApiError(err);
      setSubmitError(
        parsed.code === 'CHECKLIST_FAILED'
          ? `Checklist failed: ${parsed.message}`
          : parsed.message,
      );
    }
  };

  const checklist = checklistQuery.data;
  const canClose = Boolean(checklist?.can_close);

  return (
    <Modal
      title={period ? `Close month — ${period.name}` : 'Close month'}
      open={period !== null}
      onCancel={onClose}
      destroyOnHidden
      width={600}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="confirm"
          type="primary"
          disabled={!canClose || checklistQuery.isPending || checklistQuery.isError}
          loading={closeMutation.isPending}
          onClick={() => {
            void handleConfirmClose();
          }}
        >
          Confirm close month
        </Button>,
      ]}
    >
      {period ? (
        <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
          Period: {formatDate(period.start_date)} to {formatDate(period.end_date)}.
          Closing locks transactions for this month.
        </Typography.Paragraph>
      ) : null}

      {submitError ? (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title="Unable to close month"
          description={submitError}
        />
      ) : null}

      {checklistQuery.isPending ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : checklistQuery.isError || !checklist ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load pre-closing checklist"
          description={parseApiError(checklistQuery.error).message}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              loading={checklistQuery.isFetching}
              onClick={() => {
                void checklistQuery.refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Space orientation="vertical" size={12} style={{ width: '100%' }}>
          {!checklist.can_close ? (
            <Alert
              type="warning"
              showIcon
              title="Pre-closing checks failed"
              description="Resolve all failed checks below before closing this month."
            />
          ) : (
            <Alert
              type="success"
              showIcon
              title="All pre-closing checks passed"
              description="You can confirm to close and lock this month."
            />
          )}

          <List
            bordered
            size="small"
            dataSource={checklist.checks}
            renderItem={(check) => (
              <List.Item>
                <Space
                  style={{ width: '100%', justifyContent: 'space-between' }}
                  align="start"
                >
                  <div>
                    <Typography.Text strong>
                      {renderCheckTitle(check)}
                    </Typography.Text>
                    <div>
                      <Typography.Text type="secondary">
                        {check.message}
                      </Typography.Text>
                    </div>
                  </div>
                  {check.ok ? (
                    <Tag color="success" style={{ margin: 0 }}>
                      Passed
                    </Tag>
                  ) : (
                    <Tag color="error" style={{ margin: 0 }}>
                      Failed
                    </Tag>
                  )}
                </Space>
              </List.Item>
            )}
          />
        </Space>
      )}
    </Modal>
  );
}
