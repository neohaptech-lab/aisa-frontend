import { useEffect, useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Divider,
  Form,
  Input,
  Select,
  Skeleton,
  Switch,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import {
  useSystemOptions,
  useUpdateSystemOptions,
  type SystemOptions,
} from '../../api/donations';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  DOCUMENT_PREFIX_FIELDS,
  useDocumentPrefixes,
  useUpdateDocumentPrefixes,
  type DocumentPrefixKey,
  type DocumentPrefixesUpdate,
} from '../../api/settings';

const PREFIX_REGEX = /^[A-Za-z0-9\-/]+$/;

type BelowCostMode = SystemOptions['below_cost_sale'];

type BusinessSettingsFormValues = {
  negative_stock_allowed: boolean;
  below_cost_sale: BelowCostMode;
} & Record<DocumentPrefixKey, string>;

type FormFieldName = keyof BusinessSettingsFormValues;

const BELOW_COST_OPTIONS: { label: string; value: BelowCostMode }[] = [
  { label: 'Blocked', value: 'block' },
  { label: 'Warned', value: 'warn' },
  { label: 'Allowed', value: 'allow' },
];

const DIRECT_FIELD_NAMES = new Set<string>([
  'negative_stock_allowed',
  'below_cost_sale',
  ...DOCUMENT_PREFIX_FIELDS.map((item) => item.key),
]);

function toOptionalPrefix(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export function BusinessSettingsTab() {
  const { token } = theme.useToken();
  const [form] = Form.useForm<BusinessSettingsFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const optionsQuery = useSystemOptions();
  const prefixesQuery = useDocumentPrefixes();
  const updateOptionsMutation = useUpdateSystemOptions();
  const updatePrefixesMutation = useUpdateDocumentPrefixes();

  const [optionsVersion, setOptionsVersion] = useState<number | null>(null);
  const [prefixesVersion, setPrefixesVersion] = useState<number | null>(null);
  const [initialPrefixes, setInitialPrefixes] = useState<
    Record<DocumentPrefixKey, string | null>
  >({} as Record<DocumentPrefixKey, string | null>);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isPending = optionsQuery.isPending || prefixesQuery.isPending;
  const isError = optionsQuery.isError || prefixesQuery.isError;
  const isFetching = optionsQuery.isFetching || prefixesQuery.isFetching;
  const isSubmitting =
    updateOptionsMutation.isPending || updatePrefixesMutation.isPending;

  useEffect(() => {
    if (!optionsQuery.data || !prefixesQuery.data) {
      return;
    }

    const opts = optionsQuery.data;
    const prefData = prefixesQuery.data;

    const prefixFormValues = {} as Record<DocumentPrefixKey, string>;
    for (const item of DOCUMENT_PREFIX_FIELDS) {
      prefixFormValues[item.key] = prefData.prefixes[item.key] ?? '';
    }

    form.resetFields();
    form.setFieldsValue({
      negative_stock_allowed: opts.negative_stock_allowed,
      below_cost_sale: opts.below_cost_sale,
      ...prefixFormValues,
    });
    setOptionsVersion(opts.version);
    setPrefixesVersion(prefData.version);
    setInitialPrefixes(prefData.prefixes);
    setStaleVersionError(false);
    setFormError(null);
  }, [
    optionsQuery.data,
    optionsQuery.dataUpdatedAt,
    prefixesQuery.data,
    prefixesQuery.dataUpdatedAt,
    form,
  ]);

  const handleReload = () => {
    void optionsQuery.refetch();
    void prefixesQuery.refetch();
  };

  const handleFinish = async (values: BusinessSettingsFormValues) => {
    if (!optionsQuery.data) {
      return;
    }

    setFormError(null);
    setStaleVersionError(false);

    const baseOptions = optionsQuery.data;
    const optionsChanged =
      values.negative_stock_allowed !== baseOptions.negative_stock_allowed ||
      values.below_cost_sale !== baseOptions.below_cost_sale;

    const changedPrefixes: Partial<Record<DocumentPrefixKey, string | null>> =
      {};
    let hasPrefixChanges = false;
    const nextPrefixesSnapshot = {} as Record<DocumentPrefixKey, string | null>;

    for (const item of DOCUMENT_PREFIX_FIELDS) {
      const nextVal = toOptionalPrefix(values[item.key]);
      const prevVal = initialPrefixes[item.key] ?? null;
      nextPrefixesSnapshot[item.key] = nextVal;
      if (nextVal !== prevVal) {
        changedPrefixes[item.key] = nextVal;
        hasPrefixChanges = true;
      }
    }

    try {
      if (optionsChanged || !hasPrefixChanges) {
        const savedOptions = await updateOptionsMutation.mutateAsync({
          ...baseOptions,
          negative_stock_allowed: values.negative_stock_allowed,
          below_cost_sale: values.below_cost_sale,
          version: optionsVersion ?? baseOptions.version,
        });
        setOptionsVersion(savedOptions.version);
      }

      if (hasPrefixChanges) {
        const prefixPayload: DocumentPrefixesUpdate = {
          ...changedPrefixes,
          version: prefixesVersion ?? 0,
        };
        const savedPrefixes =
          await updatePrefixesMutation.mutateAsync(prefixPayload);
        setPrefixesVersion(savedPrefixes.version);
        setInitialPrefixes(nextPrefixesSnapshot);

        if (savedPrefixes.warnings && savedPrefixes.warnings.length > 0) {
          notificationApi.warning({
            title: 'Document prefixes saved with warnings',
            description: (
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                {savedPrefixes.warnings.map((warning, index) => (
                  <li key={`${warning.code}-${index}`}>{warning.message}</li>
                ))}
              </ul>
            ),
          });
        }
      }

      messageApi.success('Business settings saved');
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
        setStaleVersionError(true);
        return;
      }

      const rawFields = parseApiFieldErrors(error);
      const fieldUpdates: { name: FormFieldName; errors: string[] }[] = [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        if (DIRECT_FIELD_NAMES.has(key)) {
          fieldUpdates.push({
            name: key as FormFieldName,
            errors: messages,
          });
        } else {
          unmappedMessages.push(...messages);
        }
      }

      if (fieldUpdates.length > 0) {
        form.setFields(fieldUpdates);
      }

      if (fieldUpdates.length === 0 || unmappedMessages.length > 0) {
        const messageText =
          unmappedMessages.length > 0
            ? `${parsed.message} (${unmappedMessages.join('; ')})`
            : parsed.message;
        setFormError(messageText);
      }
    }
  };

  if (isPending) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </Card>
    );
  }

  if (isError || !optionsQuery.data || !prefixesQuery.data) {
    const firstError = optionsQuery.error ?? prefixesQuery.error;
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load business settings"
        description={parseApiError(firstError).message}
        action={
          <Button
            icon={<ReloadOutlined />}
            loading={isFetching}
            onClick={handleReload}
          >
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

      <Card style={{ borderColor: token.colorBorderSecondary }}>
        {staleVersionError && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            title="This record was changed by someone else. Reload and try again."
            action={
              <Button size="small" loading={isFetching} onClick={handleReload}>
                Reload
              </Button>
            }
          />
        )}

        {formError && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            title={formError}
          />
        )}

        <Form<BusinessSettingsFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) => {
            void handleFinish(values);
          }}
        >
          <Typography.Title
            level={4}
            style={{ fontSize: 16, fontWeight: 600, marginTop: 0, marginBottom: 16 }}
          >
            Stock and sales rules
          </Typography.Title>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            <Form.Item
              name="negative_stock_allowed"
              label="Negative stock allowed"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item
              name="below_cost_sale"
              label="Selling below cost"
              rules={[
                {
                  required: true,
                  message: 'Select how selling below cost is handled',
                },
              ]}
            >
              <Select options={BELOW_COST_OPTIONS} />
            </Form.Item>
          </div>

          <Divider style={{ marginTop: 16, marginBottom: 24 }} />

          <Typography.Title
            level={4}
            style={{ fontSize: 16, fontWeight: 600, marginTop: 0, marginBottom: 4 }}
          >
            Document number prefixes
          </Typography.Title>
          <Typography.Text
            type="secondary"
            style={{ display: 'block', marginBottom: 16 }}
          >
            Letters, numbers, - and / only. Numbering continues when a prefix is
            changed.
          </Typography.Text>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 16,
            }}
          >
            {DOCUMENT_PREFIX_FIELDS.map((item) => (
              <Form.Item
                key={item.key}
                name={item.key}
                label={item.label}
                style={{ marginBottom: 8 }}
                rules={[
                  {
                    validator: (_, value: string | undefined) => {
                      const trimmed = value?.trim() ?? '';
                      if (!trimmed) {
                        return Promise.resolve();
                      }
                      if (!PREFIX_REGEX.test(trimmed)) {
                        return Promise.reject(
                          new Error('Use only letters, numbers, - and /'),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input placeholder="e.g. SAL-" />
              </Form.Item>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: 24,
            }}
          >
            <Button type="primary" htmlType="submit" loading={isSubmitting}>
              Save business settings
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
