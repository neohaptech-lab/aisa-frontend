import { useEffect, useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Form,
  Skeleton,
  message,
  notification,
  theme,
} from 'antd';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  DEFAULT_ACCOUNT_ROLES,
  useDefaultAccounts,
  useUpdateDefaultAccounts,
  type DefaultAccountField,
  type DefaultAccountRole,
  type DefaultAccountsUpdate,
} from '../../api/settings';
import { PostableAccountSelect } from './PostableAccountSelect';

type DefaultAccountsFormValues = Record<DefaultAccountField, number | null>;

const FIELD_BY_KEY = new Map<string, DefaultAccountField>();
for (const entry of DEFAULT_ACCOUNT_ROLES) {
  FIELD_BY_KEY.set(entry.field, entry.field);
  FIELD_BY_KEY.set(entry.role, entry.field);
}

export function DefaultAccountsTab() {
  const { token } = theme.useToken();
  const [form] = Form.useForm<DefaultAccountsFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const defaultAccountsQuery = useDefaultAccounts();
  const updateMutation = useUpdateDefaultAccounts();

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [initialIds, setInitialIds] = useState<
    Record<DefaultAccountField, number | null>
  >({} as Record<DefaultAccountField, number | null>);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!defaultAccountsQuery.data) {
      return;
    }

    const { mappings, version } = defaultAccountsQuery.data;
    const nextValues = {} as Record<DefaultAccountField, number | null>;
    for (const item of DEFAULT_ACCOUNT_ROLES) {
      const ref = mappings[item.role as DefaultAccountRole];
      nextValues[item.field] = ref ? ref.id : null;
    }

    form.resetFields();
    form.setFieldsValue(nextValues);
    setInitialIds(nextValues);
    setLoadedVersion(version);
    setStaleVersionError(false);
    setFormError(null);
  }, [defaultAccountsQuery.data, defaultAccountsQuery.dataUpdatedAt, form]);

  const handleReload = () => {
    void defaultAccountsQuery.refetch();
  };

  const handleFinish = async (values: DefaultAccountsFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const payload: DefaultAccountsUpdate = {
      version: loadedVersion ?? 0,
    };

    for (const item of DEFAULT_ACCOUNT_ROLES) {
      const nextId = values[item.field] ?? null;
      const prevId = initialIds[item.field] ?? null;
      if (nextId !== prevId) {
        payload[item.field] = nextId;
      }
    }

    try {
      const saved = await updateMutation.mutateAsync(payload);
      setLoadedVersion(saved.version);
      setInitialIds({ ...values });
      messageApi.success('Default accounts saved');

      if (saved.warnings && saved.warnings.length > 0) {
        notificationApi.warning({
          title: 'Default accounts saved with warnings',
          description: (
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              {saved.warnings.map((warning, index) => (
                <li key={`${warning.code}-${index}`}>{warning.message}</li>
              ))}
            </ul>
          ),
        });
      }
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
        setStaleVersionError(true);
        return;
      }

      const rawFields = parseApiFieldErrors(error);
      const fieldUpdates: { name: DefaultAccountField; errors: string[] }[] =
        [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        const mappedField = FIELD_BY_KEY.get(key);
        if (mappedField) {
          fieldUpdates.push({
            name: mappedField,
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

  if (defaultAccountsQuery.isPending) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </Card>
    );
  }

  if (defaultAccountsQuery.isError || !defaultAccountsQuery.data) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load default accounts"
        description={parseApiError(defaultAccountsQuery.error).message}
        action={
          <Button
            icon={<ReloadOutlined />}
            loading={defaultAccountsQuery.isFetching}
            onClick={handleReload}
          >
            Retry
          </Button>
        }
      />
    );
  }

  const currentMappings = defaultAccountsQuery.data.mappings;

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
              <Button
                size="small"
                loading={defaultAccountsQuery.isFetching}
                onClick={handleReload}
              >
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

        <Form<DefaultAccountsFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) => {
            void handleFinish(values);
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 16,
            }}
          >
            {DEFAULT_ACCOUNT_ROLES.map((item) => (
              <Form.Item
                key={item.field}
                name={item.field}
                label={item.label}
                style={{ marginBottom: 8 }}
              >
                <PostableAccountSelect
                  initialRef={currentMappings[item.role]}
                />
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
            <Button
              type="primary"
              htmlType="submit"
              loading={updateMutation.isPending}
            >
              Save default accounts
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
