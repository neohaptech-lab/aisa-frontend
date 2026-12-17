import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  Typography,
  message,
  theme,
} from 'antd';
import { authKeys, useChangePassword } from '../../api/auth';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';

interface ChangePasswordFormValues {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

type DirectFieldName = 'current_password' | 'new_password';

const DIRECT_FIELD_NAMES = new Set<DirectFieldName>([
  'current_password',
  'new_password',
]);

function isValidNewPassword(value: string): boolean {
  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
}

export function ChangePasswordPage() {
  const { token } = theme.useToken();
  const [form] = Form.useForm<ChangePasswordFormValues>();
  const queryClient = useQueryClient();
  const [messageApi, messageContextHolder] = message.useMessage();
  const changePasswordMutation = useChangePassword();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [changedSuccess, setChangedSuccess] = useState(false);

  const handleFinish = async (values: ChangePasswordFormValues) => {
    setErrorMessage(null);
    setChangedSuccess(false);

    try {
      await changePasswordMutation.mutateAsync({
        current_password: values.current_password,
        new_password: values.new_password,
      });

      form.resetFields();
      setChangedSuccess(true);
      messageApi.success('Password changed');
      void queryClient.invalidateQueries({ queryKey: authKeys.me() });
    } catch (error) {
      const parsed = parseApiError(error);
      const rawFields = parseApiFieldErrors(error);
      const fieldUpdates: { name: DirectFieldName; errors: string[] }[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        if (DIRECT_FIELD_NAMES.has(key as DirectFieldName)) {
          fieldUpdates.push({
            name: key as DirectFieldName,
            errors: messages,
          });
        }
      }

      if (fieldUpdates.length > 0) {
        form.setFields(fieldUpdates);
      }

      setErrorMessage(parsed.message);
    }
  };

  return (
    <div>
      {messageContextHolder}

      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 24 }}
      >
        Change password
      </Typography.Title>

      <Card
        style={{
          borderColor: token.colorBorderSecondary,
          maxWidth: 480,
        }}
      >
        {changedSuccess && (
          <Alert
            type="success"
            showIcon
            closable
            onClose={() => setChangedSuccess(false)}
            style={{ marginBottom: 16 }}
            title="Your password has been updated."
          />
        )}

        {errorMessage && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            title={errorMessage}
          />
        )}

        <Form<ChangePasswordFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) => {
            void handleFinish(values);
          }}
        >
          <Form.Item
            name="current_password"
            label="Current password"
            rules={[
              {
                required: true,
                message: 'Current password is required',
              },
            ]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>

          <Form.Item
            name="new_password"
            label="New password"
            extra="At least 8 characters with at least one letter and one number."
            rules={[
              {
                required: true,
                message: 'New password is required',
              },
              {
                validator: (_, value: string | undefined) => {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!isValidNewPassword(value)) {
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
            label="Confirm new password"
            dependencies={['new_password']}
            rules={[
              {
                required: true,
                message: 'Confirm your new password',
              },
              ({ getFieldValue }) => ({
                validator(_, value: string | undefined) {
                  if (!value || getFieldValue('new_password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={changePasswordMutation.isPending}
            >
              Change password
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
