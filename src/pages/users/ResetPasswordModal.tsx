import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Form,
  Input,
  Modal,
  Space,
  Typography,
} from 'antd';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import { useResetUserPassword, type User } from '../../api/users';

interface ResetPasswordFormValues {
  new_password: string;
}

interface ResetPasswordModalProps {
  open: boolean;
  user: Pick<User, 'id' | 'full_name' | 'username'> | null;
  onClose: () => void;
  onSuccess: () => void;
}

function generateTemporaryPassword(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const all = `${letters}${digits}`;

  const randomChar = (chars: string): string => {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return chars[array[0] % chars.length];
  };

  const picked: string[] = [
    randomChar('ABCDEFGHJKLMNPQRSTUVWXYZ'),
    randomChar('abcdefghijkmnopqrstuvwxyz'),
    randomChar(digits),
    randomChar(digits),
  ];

  while (picked.length < 10) {
    picked.push(randomChar(all));
  }

  for (let i = picked.length - 1; i > 0; i -= 1) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    const j = array[0] % (i + 1);
    const temp = picked[i];
    picked[i] = picked[j];
    picked[j] = temp;
  }

  return picked.join('');
}

export function ResetPasswordModal({
  open,
  user,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  const [form] = Form.useForm<ResetPasswordFormValues>();
  const resetMutation = useResetUserPassword();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedReset, setCompletedReset] = useState<{
    temporaryPassword: string;
    mustChangePassword: boolean;
  } | null>(null);

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setErrorMessage(null);
      setCompletedReset(null);
    }
  }, [open, form]);

  const handleGenerate = () => {
    const generated = generateTemporaryPassword();
    form.setFields([
      {
        name: 'new_password',
        value: generated,
        errors: [],
      },
    ]);
  };

  const handleFinish = async (values: ResetPasswordFormValues) => {
    if (!user) {
      return;
    }

    setErrorMessage(null);
    const temporaryPassword = values.new_password;

    try {
      const result = await resetMutation.mutateAsync({
        userId: user.id,
        newPassword: temporaryPassword,
      });
      setCompletedReset({
        temporaryPassword,
        mustChangePassword: result.must_change_password,
      });
      onSuccess();
    } catch (error) {
      const parsed = parseApiError(error);
      const rawFields = parseApiFieldErrors(error);
      if (rawFields.new_password) {
        form.setFields([
          { name: 'new_password', errors: rawFields.new_password },
        ]);
      }
      setErrorMessage(parsed.message);
    }
  };

  return (
    <Modal
      title={
        user
          ? `Reset password for ${user.full_name} (${user.username})`
          : 'Reset password'
      }
      open={open}
      onCancel={onClose}
      destroyOnHidden
      footer={
        completedReset ? (
          <Button type="primary" onClick={onClose}>
            Done
          </Button>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={onClose} disabled={resetMutation.isPending}>
              Cancel
            </Button>
            <Button
              type="primary"
              loading={resetMutation.isPending}
              onClick={() => form.submit()}
            >
              Reset password
            </Button>
          </div>
        )
      }
    >
      {completedReset ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Alert
            type="success"
            showIcon
            title="Temporary password set"
            description={
              completedReset.mustChangePassword
                ? 'Share this temporary password with the user. They must change it when they next sign in.'
                : 'Share this temporary password with the user.'
            }
          />
          <div>
            <Typography.Text type="secondary">
              Temporary password:{' '}
            </Typography.Text>
            <Typography.Text code copyable>
              {completedReset.temporaryPassword}
            </Typography.Text>
          </div>
        </div>
      ) : (
        <>
          {errorMessage && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title={errorMessage}
            />
          )}

          <Form<ResetPasswordFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
            <Form.Item
              label="Temporary password"
              required
              extra="Enter a temporary password or click Generate. The user will be prompted to change it on login."
            >
              <Space.Compact style={{ width: '100%' }}>
                <Form.Item
                  name="new_password"
                  noStyle
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: 'Temporary password is required',
                    },
                  ]}
                >
                  <Input
                    placeholder="Enter temporary password"
                    autoComplete="off"
                  />
                </Form.Item>
                <Button
                  onClick={handleGenerate}
                  disabled={resetMutation.isPending}
                >
                  Generate
                </Button>
              </Space.Compact>
            </Form.Item>
          </Form>
        </>
      )}
    </Modal>
  );
}
