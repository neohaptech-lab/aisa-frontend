import { Descriptions, Drawer, Empty, Space, Tag, Typography, theme } from 'antd';
import type { AuditLogEntry } from '../../api/auditLogs';
import { formatDate } from '../../utils/format';

interface Props {
  entry: AuditLogEntry | null;
  onClose: () => void;
}

function renderValueBlock(
  label: string,
  values: Record<string, unknown> | null | undefined,
  borderColor: string,
  bgColor: string,
) {
  return (
    <div>
      <Typography.Title level={5} style={{ margin: '0 0 8px' }}>
        {label}
      </Typography.Title>
      {values && Object.keys(values).length > 0 ? (
        <pre
          style={{
            margin: 0,
            padding: 12,
            borderRadius: 6,
            border: `1px solid ${borderColor}`,
            background: bgColor,
            overflowX: 'auto',
            fontSize: 12,
          }}
        >
          {JSON.stringify(values, null, 2)}
        </pre>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={`No ${label.toLowerCase()} returned`}
        />
      )}
    </div>
  );
}

export function AuditDetailDrawer({ entry, onClose }: Props) {
  const { token } = theme.useToken();

  return (
    <Drawer
      title={entry ? `Audit log #${entry.id}` : 'Audit log'}
      open={entry !== null}
      onClose={onClose}
      size={520}
    >
      {entry ? (
        <Space orientation="vertical" size={16} style={{ width: '100%' }}>
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Timestamp">
              {formatDate(entry.occurred_at, { withTime: true })}
            </Descriptions.Item>
            <Descriptions.Item label="User">
              {entry.username ??
                (entry.user_id !== undefined && entry.user_id !== null
                  ? `User #${entry.user_id}`
                  : '-')}
            </Descriptions.Item>
            <Descriptions.Item label="Module">{entry.module}</Descriptions.Item>
            <Descriptions.Item label="Action">
              <Tag style={{ margin: 0 }}>{entry.action}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Record ref">
              {entry.record_ref ?? '-'}
            </Descriptions.Item>
            {entry.summary ? (
              <Descriptions.Item label="Summary">
                {entry.summary}
              </Descriptions.Item>
            ) : null}
          </Descriptions>

          {renderValueBlock(
            'Old values',
            entry.old_values,
            token.colorBorderSecondary,
            token.colorFillAlter,
          )}

          {renderValueBlock(
            'New values',
            entry.new_values,
            token.colorBorderSecondary,
            token.colorFillAlter,
          )}
        </Space>
      ) : null}
    </Drawer>
  );
}
