import { useEffect, useMemo, useState } from 'react';
import { CheckOutlined, ReloadOutlined, SaveOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  Popconfirm,
  Row,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import { useAccounts } from '../../api/accounts';
import { parseApiError } from '../../api/errors';
import {
  useOpeningBalances,
  usePostOpeningBalances,
  useSaveOpeningBalances,
  type OpeningBalanceLine,
} from '../../api/openingBalances';
import { formatDate, formatMoney } from '../../utils/format';
import { MONEY_PATTERN } from './formErrors';

interface LineValidationError {
  debit?: string;
  credit?: string;
}

export function OpeningBalancesPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const {
    data,
    dataUpdatedAt,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useOpeningBalances();

  const isDraft = data?.status !== 'posted';
  const postableAccountsQuery = useAccounts(
    {
      page: 1,
      page_size: 100,
      is_postable: true,
      is_active: true,
    },
    Boolean(data) && isDraft,
  );

  const saveMutation = useSaveOpeningBalances();
  const postMutation = usePostOpeningBalances();

  const [asOn, setAsOn] = useState<Dayjs | null>(null);
  const [asOnError, setAsOnError] = useState<string | null>(null);
  const [lines, setLines] = useState<OpeningBalanceLine[]>([]);
  const [lineErrors, setLineErrors] = useState<
    Record<number, LineValidationError>
  >({});
  const [loadedVersion, setLoadedVersion] = useState<number>(1);
  const [isDirty, setIsDirty] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  useEffect(() => {
    if (!data) {
      return;
    }
    setAsOn(data.as_on ? dayjs(data.as_on) : null);
    setAsOnError(null);
    setLines(data.lines.map((line) => ({ ...line })));
    setLineErrors({});
    setLoadedVersion(data.version);
    setIsDirty(false);
    setStaleVersionError(false);
    setPageError(null);
  }, [data, dataUpdatedAt]);

  const existingAccountIds = useMemo(
    () => new Set(lines.map((line) => line.account_id)),
    [lines],
  );

  const addableAccountOptions = useMemo(
    () =>
      (postableAccountsQuery.data?.items ?? [])
        .filter((acc) => !existingAccountIds.has(acc.id))
        .map((acc) => ({
          value: acc.id,
          label: `${acc.code} - ${acc.name}`,
          account: acc,
        })),
    [postableAccountsQuery.data?.items, existingAccountIds],
  );

  const filteredLines = useMemo(() => {
    const query = searchFilter.trim().toLowerCase();
    if (!query) {
      return lines;
    }
    return lines.filter(
      (line) =>
        line.account.code.toLowerCase().includes(query) ||
        line.account.name.toLowerCase().includes(query),
    );
  }, [lines, searchFilter]);

  const handleAddAccount = (accountId: number) => {
    const selected = addableAccountOptions.find(
      (opt) => opt.value === accountId,
    );
    if (!selected) {
      return;
    }
    setLines((prev) => [
      ...prev,
      {
        account_id: selected.account.id,
        account: {
          id: selected.account.id,
          code: selected.account.code,
          name: selected.account.name,
        },
        debit: '0.00',
        credit: '0.00',
      },
    ]);
    setIsDirty(true);
  };

  const handleLineChange = (
    accountId: number,
    field: 'debit' | 'credit',
    value: string,
  ) => {
    setLines((prev) =>
      prev.map((line) =>
        line.account_id === accountId ? { ...line, [field]: value } : line,
      ),
    );
    setLineErrors((prev) => {
      if (!prev[accountId]?.[field]) {
        return prev;
      }
      return {
        ...prev,
        [accountId]: {
          ...prev[accountId],
          [field]: undefined,
        },
      };
    });
    setIsDirty(true);
  };

  const validateBeforeSave = (): boolean => {
    let valid = true;
    if (!asOn || !asOn.isValid()) {
      setAsOnError('As on date is required');
      valid = false;
    } else {
      setAsOnError(null);
    }

    const nextErrors: Record<number, LineValidationError> = {};
    for (const line of lines) {
      const debitTrimmed = line.debit.trim();
      const creditTrimmed = line.credit.trim();
      const entryError: LineValidationError = {};

      if (debitTrimmed && !MONEY_PATTERN.test(debitTrimmed)) {
        entryError.debit = 'Enter a valid amount (up to 2 decimals)';
        valid = false;
      } else if (debitTrimmed.startsWith('-')) {
        entryError.debit = 'Debit cannot be negative';
        valid = false;
      }

      if (creditTrimmed && !MONEY_PATTERN.test(creditTrimmed)) {
        entryError.credit = 'Enter a valid amount (up to 2 decimals)';
        valid = false;
      } else if (creditTrimmed.startsWith('-')) {
        entryError.credit = 'Credit cannot be negative';
        valid = false;
      }

      if (entryError.debit || entryError.credit) {
        nextErrors[line.account_id] = entryError;
      }
    }

    setLineErrors(nextErrors);
    return valid;
  };

  const handleSave = async () => {
    setPageError(null);
    setStaleVersionError(false);

    if (!validateBeforeSave() || !asOn) {
      return;
    }

    try {
      const saved = await saveMutation.mutateAsync({
        as_on: asOn.format('YYYY-MM-DD'),
        lines: lines.map((line) => ({
          account_id: line.account_id,
          debit: line.debit.trim() || '0.00',
          credit: line.credit.trim() || '0.00',
        })),
        version: loadedVersion,
      });

      messageApi.success('Opening balances saved');
      if (saved.warnings && saved.warnings.length > 0) {
        notificationApi.warning({
          title: 'Opening balances saved with warnings',
          description: (
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              {saved.warnings.map((w, idx) => (
                <li key={`${w.code}-${idx}`}>{w.message}</li>
              ))}
            </ul>
          ),
        });
      }
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
        setStaleVersionError(true);
        return;
      }
      if (parsed.fields.as_on) {
        setAsOnError(parsed.fields.as_on);
      }
      setPageError(parsed.message);
    }
  };

  const handlePost = async () => {
    setPageError(null);
    try {
      await postMutation.mutateAsync();
      messageApi.success('Opening balances posted to the ledger');
    } catch (err) {
      const msg = parseApiError(err).message;
      setPageError(msg);
      messageApi.error(msg);
    }
  };

  const isPosted = data?.status === 'posted';

  const columns: ColumnsType<OpeningBalanceLine> = [
    {
      title: 'Code',
      key: 'code',
      width: 130,
      render: (_, record) => record.account.code,
    },
    {
      title: 'Account',
      key: 'name',
      render: (_, record) => record.account.name,
    },
    {
      title: 'Debit (Rs)',
      key: 'debit',
      align: 'right',
      width: 210,
      render: (_, record) => {
        if (isPosted) {
          return formatMoney(record.debit);
        }
        const fieldErr = lineErrors[record.account_id]?.debit;
        return (
          <div>
            <Input
              inputMode="decimal"
              value={record.debit}
              status={fieldErr ? 'error' : undefined}
              style={{ textAlign: 'right' }}
              onChange={(e) =>
                handleLineChange(record.account_id, 'debit', e.target.value)
              }
            />
            {fieldErr && (
              <Typography.Text
                type="danger"
                style={{ display: 'block', fontSize: 12, marginTop: 4 }}
              >
                {fieldErr}
              </Typography.Text>
            )}
          </div>
        );
      },
    },
    {
      title: 'Credit (Rs)',
      key: 'credit',
      align: 'right',
      width: 210,
      render: (_, record) => {
        if (isPosted) {
          return formatMoney(record.credit);
        }
        const fieldErr = lineErrors[record.account_id]?.credit;
        return (
          <div>
            <Input
              inputMode="decimal"
              value={record.credit}
              status={fieldErr ? 'error' : undefined}
              style={{ textAlign: 'right' }}
              onChange={(e) =>
                handleLineChange(record.account_id, 'credit', e.target.value)
              }
            />
            {fieldErr && (
              <Typography.Text
                type="danger"
                style={{ display: 'block', fontSize: 12, marginTop: 4 }}
              >
                {fieldErr}
              </Typography.Text>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <Space size={12} align="center">
          <Typography.Title
            level={2}
            style={{ fontSize: 20, fontWeight: 600, margin: 0 }}
          >
            Opening balances
          </Typography.Title>
          {data && (
            <Tag color={isPosted ? 'success' : 'warning'}>
              {isPosted ? 'Posted' : 'Draft'}
            </Tag>
          )}
        </Space>

        {data && !isPosted && (
          <Space size={8} wrap>
            <Popconfirm
              title="Post opening balances to the ledger? Once posted, opening balances become read-only."
              okText="Post"
              cancelText="Cancel"
              disabled={isDirty || !data.is_balanced || saveMutation.isPending}
              okButtonProps={{ loading: postMutation.isPending }}
              onConfirm={() => {
                void handlePost();
              }}
            >
              <Button
                icon={<CheckOutlined />}
                loading={postMutation.isPending}
                disabled={
                  isDirty || !data.is_balanced || saveMutation.isPending
                }
              >
                Post opening balances
              </Button>
            </Popconfirm>

            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saveMutation.isPending}
              disabled={postMutation.isPending}
              onClick={() => {
                void handleSave();
              }}
            >
              Save
            </Button>
          </Space>
        )}
      </div>

      {isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      ) : isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load opening balances"
          description={parseApiError(error).message}
          action={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={isFetching}
              onClick={() => {
                void refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <div>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={isFetching}
                  onClick={() => {
                    void refetch();
                  }}
                >
                  Reload
                </Button>
              }
            />
          )}

          {pageError && (
            <Alert
              type="error"
              showIcon
              closable
              onClose={() => setPageError(null)}
              style={{ marginBottom: 16 }}
              title={pageError}
            />
          )}

          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={12} md={6}>
              <Card
                size="small"
                style={{ borderColor: token.colorBorderSecondary }}
              >
                <Typography.Text type="secondary">As on date</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {isPosted ? (
                    <Typography.Text strong style={{ fontSize: 16 }}>
                      {formatDate(data.as_on)}
                    </Typography.Text>
                  ) : (
                    <div>
                      <DatePicker
                        format="DD-MMM-YYYY"
                        value={asOn}
                        status={asOnError ? 'error' : undefined}
                        style={{ width: '100%' }}
                        onChange={(next) => {
                          setAsOn(next);
                          setAsOnError(null);
                          setIsDirty(true);
                        }}
                      />
                      {asOnError && (
                        <Typography.Text
                          type="danger"
                          style={{
                            display: 'block',
                            fontSize: 12,
                            marginTop: 4,
                          }}
                        >
                          {asOnError}
                        </Typography.Text>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Card
                size="small"
                style={{ borderColor: token.colorBorderSecondary }}
              >
                <Typography.Text type="secondary">
                  Total debit (Rs)
                </Typography.Text>
                <div style={{ marginTop: 8 }}>
                  <Typography.Text strong style={{ fontSize: 16 }}>
                    {formatMoney(data.total_debit)}
                  </Typography.Text>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Card
                size="small"
                style={{ borderColor: token.colorBorderSecondary }}
              >
                <Typography.Text type="secondary">
                  Total credit (Rs)
                </Typography.Text>
                <div style={{ marginTop: 8 }}>
                  <Typography.Text strong style={{ fontSize: 16 }}>
                    {formatMoney(data.total_credit)}
                  </Typography.Text>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Card
                size="small"
                style={{ borderColor: token.colorBorderSecondary }}
              >
                <Space
                  size={8}
                  style={{ width: '100%', justifyContent: 'space-between' }}
                >
                  <Typography.Text type="secondary">
                    Difference (Rs)
                  </Typography.Text>
                  <Tag
                    color={data.is_balanced ? 'success' : 'warning'}
                    style={{ margin: 0 }}
                  >
                    {data.is_balanced ? 'Balanced' : 'Unbalanced'}
                  </Tag>
                </Space>
                <div style={{ marginTop: 8 }}>
                  <Typography.Text strong style={{ fontSize: 16 }}>
                    {formatMoney(data.difference)}
                  </Typography.Text>
                </div>
              </Card>
            </Col>
          </Row>

          {isDirty && !isPosted && (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
              title="You have unsaved edits. Save to update total debit, total credit and difference from the server."
            />
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <Input.Search
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              onSearch={(value) => setSearchFilter(value)}
              placeholder="Filter listed accounts by code or name"
              allowClear
              style={{ width: 280 }}
            />

            {!isPosted && (
              <Select<number>
                value={undefined}
                onChange={handleAddAccount}
                showSearch
                optionFilterProp="label"
                loading={postableAccountsQuery.isPending}
                placeholder="Add account to opening balances"
                notFoundContent="No additional postable accounts"
                style={{ width: 300 }}
                options={addableAccountOptions}
              />
            )}
          </div>

          <Card
            style={{ borderColor: token.colorBorderSecondary }}
            styles={{ body: { padding: 0 } }}
          >
            <Table<OpeningBalanceLine>
              rowKey="account_id"
              columns={columns}
              dataSource={filteredLines}
              loading={isFetching && !isPending}
              pagination={false}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: 'No opening balance lines' }}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
