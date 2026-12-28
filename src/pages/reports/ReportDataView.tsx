import { Card, Col, Descriptions, Empty, Row, Space, Table, Tag, Typography, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReportResponse, TrialBalanceData, TrialBalanceRow } from '../../api/reports';
import { formatDate, formatMoney } from '../../utils/format';

const MONEY_VALUE_PATTERN = /^-?\d{1,12}\.\d{2}$/;
const DATE_VALUE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T.*)?$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isObjectArray(value: unknown): value is Record<string, unknown>[] {
  return Array.isArray(value) && value.every((item) => isPlainObject(item));
}

function isMoneyString(value: unknown): value is string {
  return typeof value === 'string' && MONEY_VALUE_PATTERN.test(value.trim());
}

function isDateString(value: unknown): value is string {
  return typeof value === 'string' && DATE_VALUE_PATTERN.test(value.trim());
}

function isRefLike(
  value: unknown,
): value is { id?: number; code?: string; name: string } {
  return (
    isPlainObject(value) &&
    typeof value.name === 'string' &&
    (value.code === undefined || typeof value.code === 'string')
  );
}

function toSentenceLabel(key: string): string {
  const spaced = key.replace(/_/g, ' ').trim();
  if (!spaced) {
    return key;
  }
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function renderScalarValue(value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  if (isMoneyString(value)) {
    return formatMoney(value);
  }
  if (isDateString(value)) {
    return formatDate(value);
  }
  if (isRefLike(value)) {
    return value.code ? `${value.code} - ${value.name}` : value.name;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }
  return JSON.stringify(value);
}

function buildDynamicColumns(
  rows: Record<string, unknown>[],
): ColumnsType<Record<string, unknown>> {
  const keys: string[] = [];
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!keys.includes(key)) {
        keys.push(key);
      }
    }
  }

  return keys.map((key) => {
    const sampleValues = rows
      .map((row) => row[key])
      .filter((val) => val !== null && val !== undefined && val !== '');
    const isMoneyCol =
      sampleValues.length > 0 && sampleValues.every((val) => isMoneyString(val));
    const baseTitle = toSentenceLabel(key);
    const title = isMoneyCol && !baseTitle.includes('(Rs)')
      ? `${baseTitle} (Rs)`
      : baseTitle;

    return {
      title,
      dataIndex: key,
      key,
      align: isMoneyCol ? ('right' as const) : ('left' as const),
      render: (value: unknown) => {
        if (typeof value === 'boolean') {
          return value ? (
            <Tag color="success">Yes</Tag>
          ) : (
            <Tag color="default">No</Tag>
          );
        }
        if (isMoneyString(value)) {
          return formatMoney(value);
        }
        if (isDateString(value)) {
          return formatDate(value);
        }
        if (isRefLike(value)) {
          return value.code ? `${value.code} - ${value.name}` : value.name;
        }
        if (value === null || value === undefined || value === '') {
          return '-';
        }
        if (typeof value === 'string' || typeof value === 'number') {
          return String(value);
        }
        return JSON.stringify(value);
      },
    };
  });
}

function TrialBalanceView({ data }: { data: TrialBalanceData }) {
  const { token } = theme.useToken();

  const columns: ColumnsType<TrialBalanceRow> = [
    {
      title: 'Code',
      dataIndex: ['account', 'code'],
      key: 'code',
      width: 110,
    },
    {
      title: 'Account',
      dataIndex: ['account', 'name'],
      key: 'name',
    },
    {
      title: 'Type',
      dataIndex: 'account_type',
      key: 'account_type',
      width: 140,
      render: (value: string) => <Tag>{toSentenceLabel(value)}</Tag>,
    },
    {
      title: 'Debit (Rs)',
      dataIndex: 'debit',
      key: 'debit',
      align: 'right',
      width: 160,
      render: (value: string) => formatMoney(value),
    },
    {
      title: 'Credit (Rs)',
      dataIndex: 'credit',
      key: 'credit',
      align: 'right',
      width: 160,
      render: (value: string) => formatMoney(value),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Typography.Text type="secondary">As on</Typography.Text>
            <Typography.Title level={4} style={{ margin: '4px 0 0' }}>
              {formatDate(data.as_on)}
            </Typography.Title>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Typography.Text type="secondary">Total debit</Typography.Text>
            <Typography.Title level={4} style={{ margin: '4px 0 0' }}>
              {formatMoney(data.total_debit, { prefix: true })}
            </Typography.Title>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Space style={{ justifyContent: 'space-between', width: '100%' }}>
              <Typography.Text type="secondary">Total credit</Typography.Text>
              {data.is_balanced ? (
                <Tag color="success">Balanced</Tag>
              ) : (
                <Tag color="error">Unbalanced</Tag>
              )}
            </Space>
            <Typography.Title level={4} style={{ margin: '4px 0 0' }}>
              {formatMoney(data.total_credit, { prefix: true })}
            </Typography.Title>
          </Card>
        </Col>
      </Row>

      <Card styles={{ body: { padding: 0 } }}>
        <Table<TrialBalanceRow>
          rowKey={(row) => `${row.account.id}-${row.account.code}`}
          columns={columns}
          dataSource={data.rows ?? []}
          pagination={false}
          scroll={{ x: 'max-content' }}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3}>
                <Typography.Text strong>Total</Typography.Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3} align="right">
                <Typography.Text strong style={{ color: token.colorText }}>
                  {formatMoney(data.total_debit)}
                </Typography.Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={4} align="right">
                <Typography.Text strong style={{ color: token.colorText }}>
                  {formatMoney(data.total_credit)}
                </Typography.Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Card>
    </Space>
  );
}

function GenericDataBlock({
  title,
  payload,
}: {
  title?: string;
  payload: Record<string, unknown>;
}) {
  const scalarEntries: [string, unknown][] = [];
  const arrayEntries: [string, Record<string, unknown>[]][] = [];
  const objectEntries: [string, Record<string, unknown>][] = [];

  for (const [key, value] of Object.entries(payload)) {
    if (isObjectArray(value)) {
      arrayEntries.push([key, value]);
    } else if (isPlainObject(value) && !isRefLike(value)) {
      objectEntries.push([key, value]);
    } else if (!Array.isArray(value)) {
      scalarEntries.push([key, value]);
    }
  }

  const hasContent =
    scalarEntries.length > 0 ||
    arrayEntries.length > 0 ||
    objectEntries.length > 0;

  if (!hasContent) {
    return (
      <Card title={title}>
        <Empty description="No data returned for this section." />
      </Card>
    );
  }

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {scalarEntries.length > 0 && (
        <Card size="small" title={title}>
          <Row gutter={[16, 12]}>
            {scalarEntries.map(([key, value]) => (
              <Col key={key} xs={24} sm={12} md={8} lg={6}>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {toSentenceLabel(key)}
                </Typography.Text>
                <div style={{ fontWeight: 600, fontSize: 15, marginTop: 2 }}>
                  {typeof value === 'boolean' ? (
                    value ? (
                      <Tag color="success">Yes</Tag>
                    ) : (
                      <Tag color="default">No</Tag>
                    )
                  ) : isMoneyString(value) ? (
                    formatMoney(value, { prefix: true })
                  ) : (
                    renderScalarValue(value)
                  )}
                </div>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {arrayEntries.map(([key, rows]) => (
        <Card
          key={key}
          size="small"
          title={
            key === 'rows' || key === 'items'
              ? title
              : toSentenceLabel(key)
          }
          styles={{ body: { padding: 0 } }}
        >
          {rows.length === 0 ? (
            <div style={{ padding: 24 }}>
              <Empty description="No rows found for the selected filters." />
            </div>
          ) : (
            <Table<Record<string, unknown>>
              rowKey={(_, index) => String(index)}
              columns={buildDynamicColumns(rows)}
              dataSource={rows}
              pagination={rows.length > 50 ? { pageSize: 50 } : false}
              scroll={{ x: 'max-content' }}
            />
          )}
        </Card>
      ))}

      {objectEntries.map(([key, nested]) => (
        <GenericDataBlock
          key={key}
          title={toSentenceLabel(key)}
          payload={nested}
        />
      ))}
    </Space>
  );
}

export function ReportDataView({
  report,
}: {
  report: ReportResponse<Record<string, unknown>>;
}) {
  const { token } = theme.useToken();
  const { header, title, params, data } = report;

  const isTrialBalance =
    report.name === 'trial-balance' &&
    isPlainObject(data) &&
    Array.isArray(data.rows) &&
    typeof data.total_debit === 'string' &&
    typeof data.total_credit === 'string';

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {header && (
        <Card
          size="small"
          style={{
            borderColor: token.colorBorderSecondary,
          }}
        >
          <Descriptions
            size="small"
            column={{ xs: 1, sm: 2, md: 3 }}
            title={header.company?.name || title}
          >
            {header.company?.address && (
              <Descriptions.Item label="Address">
                {header.company.address}
              </Descriptions.Item>
            )}
            {header.generated_at && (
              <Descriptions.Item label="Generated at">
                {formatDate(header.generated_at, { withTime: true })}
              </Descriptions.Item>
            )}
            {header.generated_by && (
              <Descriptions.Item label="Generated by">
                {header.generated_by}
              </Descriptions.Item>
            )}
            {params &&
              Object.entries(params).map(([key, value]) => (
                <Descriptions.Item key={key} label={toSentenceLabel(key)}>
                  {renderScalarValue(value)}
                </Descriptions.Item>
              ))}
          </Descriptions>
        </Card>
      )}

      {isTrialBalance ? (
        <TrialBalanceView data={data as unknown as TrialBalanceData} />
      ) : isPlainObject(data) ? (
        <GenericDataBlock payload={data} />
      ) : (
        <Card>
          <Empty description="No report data available." />
        </Card>
      )}
    </Space>
  );
}
