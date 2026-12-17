import { useEffect, useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Divider,
  Form,
  Input,
  Skeleton,
  Typography,
  theme,
} from 'antd';
import type { Dayjs } from 'dayjs';
import { Navigate, useNavigate } from 'react-router-dom';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import { useFirstRunSetup, useFirstRunStatus } from '../../api/setup';
import aisaLogo from '../../assets/brand/aisa-logo.svg';

const SHORT_NAME_REGEX = /^[A-Za-z0-9_-]+$/;

interface SetupFormValues {
  admin: {
    full_name: string;
    username: string;
    password: string;
  };
  confirm_password: string;
  company: {
    name: string;
    short_name: string;
  };
  fiscal_year: {
    start_date: Dayjs;
    end_date: Dayjs;
  };
}

type FieldPath =
  | ['admin', 'full_name']
  | ['admin', 'username']
  | ['admin', 'password']
  | ['company', 'name']
  | ['company', 'short_name']
  | ['fiscal_year', 'start_date']
  | ['fiscal_year', 'end_date'];

const FIELD_PATH_MAP: Record<string, FieldPath> = {
  'admin.full_name': ['admin', 'full_name'],
  full_name: ['admin', 'full_name'],
  'admin.username': ['admin', 'username'],
  username: ['admin', 'username'],
  'admin.password': ['admin', 'password'],
  password: ['admin', 'password'],
  'company.name': ['company', 'name'],
  'company.short_name': ['company', 'short_name'],
  short_name: ['company', 'short_name'],
  'fiscal_year.start_date': ['fiscal_year', 'start_date'],
  start_date: ['fiscal_year', 'start_date'],
  'fiscal_year.end_date': ['fiscal_year', 'end_date'],
  end_date: ['fiscal_year', 'end_date'],
};

function isValidPassword(value: string): boolean {
  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
}

export function SetupPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const [form] = Form.useForm<SetupFormValues>();

  const statusQuery = useFirstRunStatus();
  const setupMutation = useFirstRunSetup();

  const [formError, setFormError] = useState<string | null>(null);
  const [showSlowNotice, setShowSlowNotice] = useState(false);

  const isCheckingStatus = statusQuery.isPending;

  useEffect(() => {
    if (!isCheckingStatus) {
      setShowSlowNotice(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowSlowNotice(true);
    }, 5000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isCheckingStatus]);

  if (statusQuery.data && !statusQuery.data.required) {
    return <Navigate to="/login" replace />;
  }

  const handleFinish = async (values: SetupFormValues) => {
    setFormError(null);

    try {
      await setupMutation.mutateAsync({
        admin: {
          full_name: values.admin.full_name.trim(),
          username: values.admin.username.trim(),
          password: values.admin.password,
        },
        company: {
          name: values.company.name.trim(),
          short_name: values.company.short_name.trim(),
        },
        fiscal_year: {
          start_date: values.fiscal_year.start_date.format('YYYY-MM-DD'),
          end_date: values.fiscal_year.end_date.format('YYYY-MM-DD'),
        },
      });
      navigate('/login', { replace: true });
    } catch (error) {
      const parsed = parseApiError(error);
      const rawFields = parseApiFieldErrors(error);
      const fieldUpdates: { name: FieldPath; errors: string[] }[] = [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        const path = FIELD_PATH_MAP[key];
        if (path) {
          fieldUpdates.push({ name: path, errors: messages });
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

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: token.colorBgLayout,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 520,
          borderColor: token.colorBorderSecondary,
        }}
        styles={{ body: { padding: 24 } }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: 24,
          }}
        >
          <img
            src={aisaLogo}
            alt="AISA"
            style={{
              height: 40,
              width: 'auto',
              display: 'block',
            }}
          />
          <Typography.Title
            level={3}
            style={{ fontSize: 18, fontWeight: 600, marginTop: 12, marginBottom: 4 }}
          >
            First-run setup
          </Typography.Title>
          <Typography.Text type="secondary" style={{ fontSize: 14 }}>
            Create the administrator account, showroom profile and initial fiscal
            year
          </Typography.Text>
        </div>

        {statusQuery.isPending ? (
          <div>
            <Skeleton active paragraph={{ rows: 6 }} />
            {showSlowNotice && (
              <Typography.Text
                type="secondary"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  marginTop: 12,
                  fontSize: 12,
                }}
              >
                Starting server, please wait...
              </Typography.Text>
            )}
          </div>
        ) : statusQuery.isError ? (
          <Alert
            type="error"
            showIcon
            title="Unable to check setup status"
            description={parseApiError(statusQuery.error).message}
            action={
              <Button
                icon={<ReloadOutlined />}
                loading={statusQuery.isFetching}
                onClick={() => {
                  void statusQuery.refetch();
                }}
              >
                Retry
              </Button>
            }
          />
        ) : (
          <>
            {formError && (
              <Alert
                type="error"
                showIcon
                style={{ marginBottom: 16 }}
                title={formError}
              />
            )}

            <Form<SetupFormValues>
              form={form}
              layout="vertical"
              onFinish={(values) => {
                void handleFinish(values);
              }}
            >
              <Typography.Text strong style={{ display: 'block', marginBottom: 12 }}>
                Administrator
              </Typography.Text>

              <Form.Item
                name={['admin', 'full_name']}
                label="Administrator name"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: 'Administrator name is required',
                  },
                ]}
              >
                <Input />
              </Form.Item>

              <Form.Item
                name={['admin', 'username']}
                label="Username"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: 'Username is required',
                  },
                ]}
              >
                <Input autoComplete="username" />
              </Form.Item>

              <Form.Item
                name={['admin', 'password']}
                label="Password"
                extra="At least 8 characters with at least one letter and one number."
                rules={[
                  { required: true, message: 'Password is required' },
                  {
                    validator: (_, value: string | undefined) => {
                      if (!value) {
                        return Promise.resolve();
                      }
                      if (!isValidPassword(value)) {
                        return Promise.reject(
                          new Error(
                            'Enter at least 8 characters with at least one letter and one number',
                          ),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input.Password autoComplete="new-password" />
              </Form.Item>

              <Form.Item
                name="confirm_password"
                label="Confirm password"
                dependencies={[['admin', 'password']]}
                rules={[
                  { required: true, message: 'Confirm your password' },
                  ({ getFieldValue }) => ({
                    validator(_, value: string | undefined) {
                      if (
                        !value ||
                        getFieldValue(['admin', 'password']) === value
                      ) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error('Passwords do not match'),
                      );
                    },
                  }),
                ]}
              >
                <Input.Password autoComplete="new-password" />
              </Form.Item>

              <Divider style={{ marginTop: 16, marginBottom: 16 }} />

              <Typography.Text strong style={{ display: 'block', marginBottom: 12 }}>
                Showroom
              </Typography.Text>

              <Form.Item
                name={['company', 'name']}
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
                name={['company', 'short_name']}
                label="Short name"
                extra="Letters, digits, - and _ only"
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

              <Divider style={{ marginTop: 16, marginBottom: 16 }} />

              <Typography.Text strong style={{ display: 'block', marginBottom: 12 }}>
                Fiscal year
              </Typography.Text>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                }}
              >
                <Form.Item
                  name={['fiscal_year', 'start_date']}
                  label="Start date"
                  rules={[
                    { required: true, message: 'Start date is required' },
                  ]}
                >
                  <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
                </Form.Item>

                <Form.Item
                  name={['fiscal_year', 'end_date']}
                  label="End date"
                  dependencies={[['fiscal_year', 'start_date']]}
                  rules={[
                    { required: true, message: 'End date is required' },
                    ({ getFieldValue }) => ({
                      validator(_, value: Dayjs | undefined) {
                        const startDate = getFieldValue([
                          'fiscal_year',
                          'start_date',
                        ]) as Dayjs | undefined;
                        if (!value || !startDate) {
                          return Promise.resolve();
                        }
                        if (!value.isAfter(startDate, 'day')) {
                          return Promise.reject(
                            new Error('End date must be after start date'),
                          );
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
                </Form.Item>
              </div>

              <Button
                type="primary"
                htmlType="submit"
                block
                loading={setupMutation.isPending}
                style={{ marginTop: 8 }}
              >
                Complete setup
              </Button>
            </Form>
          </>
        )}
      </Card>
    </div>
  );
}
