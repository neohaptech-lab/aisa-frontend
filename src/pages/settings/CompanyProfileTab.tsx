import { useEffect, useState } from 'react';
import {
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  Skeleton,
  Space,
  Typography,
  Upload,
  message,
  notification,
  theme,
} from 'antd';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  resolveCompanyLogoUrl,
  useCompanyProfile,
  useUpdateCompanyProfile,
  useUploadCompanyLogo,
} from '../../api/settings';

const SHORT_NAME_REGEX = /^[A-Za-z0-9_-]+$/;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ALLOWED_LOGO_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_LOGO_BYTES = 512 * 1024;

interface CompanyFormValues {
  name: string;
  short_name: string;
  address?: string;
  phones: string[];
  email?: string;
  ntn?: string;
}

type FormFieldName = keyof CompanyFormValues;

const DIRECT_FIELD_NAMES = new Set<FormFieldName>([
  'name',
  'short_name',
  'address',
  'phones',
  'email',
  'ntn',
]);

function toOptionalString(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export function CompanyProfileTab() {
  const { token } = theme.useToken();
  const [form] = Form.useForm<CompanyFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const companyQuery = useCompanyProfile();
  const updateMutation = useUpdateCompanyProfile();
  const uploadLogoMutation = useUploadCompanyLogo();

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoCacheBust, setLogoCacheBust] = useState<number>(0);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);

  useEffect(() => {
    if (!companyQuery.data) {
      return;
    }

    const profile = companyQuery.data;
    form.resetFields();
    form.setFieldsValue({
      name: profile.name ?? '',
      short_name: profile.short_name ?? '',
      address: profile.address ?? '',
      phones:
        profile.phones && profile.phones.length > 0 ? profile.phones : [''],
      email: profile.email ?? '',
      ntn: profile.ntn ?? '',
    });
    setLoadedVersion(profile.version);
    setStaleVersionError(false);
    setFormError(null);
    setLogoLoadFailed(false);
  }, [companyQuery.data, companyQuery.dataUpdatedAt, form]);

  const handleReload = () => {
    void companyQuery.refetch();
  };

  const handleLogoUpload = async (file: File) => {
    setLogoError(null);

    if (!ALLOWED_LOGO_TYPES.has(file.type)) {
      setLogoError('Logo must be a PNG, JPEG or WebP image.');
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('Logo file size must not exceed 512 KB.');
      return;
    }

    try {
      const updated = await uploadLogoMutation.mutateAsync(file);
      setLoadedVersion(updated.version);
      setLogoCacheBust((prev) => prev + 1);
      setLogoLoadFailed(false);
      messageApi.success('Logo uploaded');
    } catch (error) {
      setLogoError(parseApiError(error).message);
    }
  };

  const handleFinish = async (values: CompanyFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const cleanedPhones = (values.phones ?? [])
      .map((item) => item?.trim() ?? '')
      .filter((item) => item.length > 0);

    try {
      const saved = await updateMutation.mutateAsync({
        name: values.name.trim(),
        short_name: values.short_name.trim(),
        address: toOptionalString(values.address),
        phones: cleanedPhones,
        email: toOptionalString(values.email),
        ntn: toOptionalString(values.ntn),
        version: loadedVersion ?? 0,
      });

      setLoadedVersion(saved.version);
      messageApi.success('Company profile saved');

      if (saved.warnings && saved.warnings.length > 0) {
        notificationApi.warning({
          title: 'Company profile saved with warnings',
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
      const fieldUpdates: { name: FormFieldName; errors: string[] }[] = [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        if (DIRECT_FIELD_NAMES.has(key as FormFieldName)) {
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

  if (companyQuery.isPending) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (companyQuery.isError || !companyQuery.data) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load company profile"
        description={parseApiError(companyQuery.error).message}
        action={
          <Button
            icon={<ReloadOutlined />}
            loading={companyQuery.isFetching}
            onClick={handleReload}
          >
            Retry
          </Button>
        }
      />
    );
  }

  const resolvedLogoSrc = resolveCompanyLogoUrl(
    companyQuery.data.logo_url,
    logoCacheBust,
  );

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

      <Card
        style={{
          borderColor: token.colorBorderSecondary,
          maxWidth: 680,
        }}
      >
        {staleVersionError && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            title="This record was changed by someone else. Reload and try again."
            action={
              <Button
                size="small"
                loading={companyQuery.isFetching}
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

        <div
          style={{
            marginBottom: 24,
            paddingBottom: 16,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Typography.Text strong style={{ display: 'block', marginBottom: 8 }}>
            Company logo
          </Typography.Text>

          <Space size={16} align="center" wrap>
            {resolvedLogoSrc && !logoLoadFailed ? (
              <img
                src={resolvedLogoSrc}
                alt="Company logo"
                onError={() => setLogoLoadFailed(true)}
                style={{
                  height: 48,
                  width: 'auto',
                  maxWidth: 160,
                  objectFit: 'contain',
                  display: 'block',
                  border: `1px solid ${token.colorBorderSecondary}`,
                  borderRadius: token.borderRadius,
                  padding: 4,
                }}
              />
            ) : (
              <Typography.Text type="secondary">
                No logo uploaded
              </Typography.Text>
            )}

            <Upload
              accept="image/png,image/jpeg,image/webp"
              showUploadList={false}
              beforeUpload={(file) => {
                void handleLogoUpload(file);
                return false;
              }}
            >
              <Button
                icon={<UploadOutlined />}
                loading={uploadLogoMutation.isPending}
              >
                Upload logo
              </Button>
            </Upload>
          </Space>

          <Typography.Text
            type="secondary"
            style={{ display: 'block', marginTop: 8, fontSize: 12 }}
          >
            PNG, JPEG or WebP, up to 512 KB.
          </Typography.Text>

          {logoError && (
            <Alert
              type="error"
              showIcon
              style={{ marginTop: 12 }}
              title={logoError}
            />
          )}
        </div>

        <Form<CompanyFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) => {
            void handleFinish(values);
          }}
        >
          <Form.Item
            name="name"
            label="Showroom name"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Showroom name is required',
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="short_name"
            label="Short name"
            extra="Letters, digits, - and _ only (used in backup file names)"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Short name is required',
              },
              {
                validator: (_, value: string | undefined) => {
                  const trimmed = value?.trim() ?? '';
                  if (!trimmed) {
                    return Promise.resolve();
                  }
                  if (!SHORT_NAME_REGEX.test(trimmed)) {
                    return Promise.reject(
                      new Error('Use only letters, numbers, - and _'),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="address" label="Address">
            <Input.TextArea rows={2} />
          </Form.Item>

          <Form.Item label="Phones">
            <Form.List name="phones">
              {(fields, { add, remove }) => (
                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  {fields.map((field) => (
                    <div
                      key={field.key}
                      style={{ display: 'flex', gap: 8, alignItems: 'center' }}
                    >
                      <Form.Item {...field} noStyle>
                        <Input placeholder="e.g. 042-35000000" />
                      </Form.Item>
                      {fields.length > 1 && (
                        <Button
                          icon={<DeleteOutlined />}
                          aria-label="Remove phone"
                          onClick={() => remove(field.name)}
                        />
                      )}
                    </div>
                  ))}
                  <div>
                    <Button
                      type="dashed"
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={() => add('')}
                    >
                      Add phone
                    </Button>
                  </div>
                </div>
              )}
            </Form.List>
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              {
                validator: (_, value: string | undefined) => {
                  const trimmed = value?.trim() ?? '';
                  if (!trimmed) {
                    return Promise.resolve();
                  }
                  if (!EMAIL_REGEX.test(trimmed)) {
                    return Promise.reject(
                      new Error('Enter a valid email address'),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="ntn" label="NTN">
            <Input />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={updateMutation.isPending}
            >
              Save company profile
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
