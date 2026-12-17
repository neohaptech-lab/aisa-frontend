import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Drawer,
  Form,
  Input,
  Select,
  Spin,
  Tag,
} from 'antd';
import type { UserPrivileges } from '../../api/auth';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  useCreateUser,
  useUpdateUser,
  useUser,
  type User,
  type UserRole,
} from '../../api/users';

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

interface UserFormValues {
  full_name: string;
  username: string;
  email?: string;
  phone?: string;
  role: UserRole;
  password?: string;
}

type FormFieldName = keyof UserFormValues;

const DIRECT_FIELD_NAMES = new Set<FormFieldName>([
  'full_name',
  'username',
  'email',
  'phone',
  'role',
  'password',
]);

const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: 'Administrator', value: 'administrator' },
  { label: 'Operator', value: 'operator' },
];

interface UserFormDrawerProps {
  open: boolean;
  userId: number | null;
  onClose: () => void;
  onSaved: (user: User) => void;
}

function toOptionalString(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export function UserFormDrawer({
  open,
  userId,
  onClose,
  onSaved,
}: UserFormDrawerProps) {
  const [form] = Form.useForm<UserFormValues>();
  const isEdit = userId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [loadedPrivileges, setLoadedPrivileges] = useState<
    UserPrivileges | undefined
  >(undefined);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const userQuery = useUser(userId, open);
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && userQuery.isPending;
  const isEditLoadError = isEdit && userQuery.isError;

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setLoadedVersion(null);
      setLoadedPrivileges(undefined);
      setStaleVersionError(false);
      setFormError(null);
      return;
    }

    if (!isEdit) {
      form.resetFields();
      form.setFieldsValue({
        full_name: '',
        username: '',
        email: '',
        phone: '',
        role: 'operator',
        password: '',
      });
      setLoadedVersion(null);
      setLoadedPrivileges(undefined);
      setStaleVersionError(false);
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !userQuery.data) {
      return;
    }

    const user = userQuery.data;
    form.resetFields();
    form.setFieldsValue({
      full_name: user.full_name,
      username: user.username,
      email: user.email ?? '',
      phone: user.phone ?? '',
      role: user.role,
    });
    setLoadedVersion(user.version);
    setLoadedPrivileges(user.privileges);
    setStaleVersionError(false);
    setFormError(null);
  }, [open, isEdit, userQuery.data, userQuery.dataUpdatedAt, form]);

  const handleReloadStaleRecord = () => {
    void userQuery.refetch();
  };

  const handleFinish = async (values: UserFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const basePayload = {
      full_name: values.full_name.trim(),
      username: values.username.trim(),
      email: toOptionalString(values.email),
      phone: toOptionalString(values.phone),
      role: values.role,
    };

    try {
      const saved =
        isEdit && userId !== null
          ? await updateMutation.mutateAsync({
              id: userId,
              data: {
                ...basePayload,
                ...(loadedPrivileges ? { privileges: loadedPrivileges } : {}),
                version: loadedVersion ?? 0,
              },
            })
          : await createMutation.mutateAsync({
              ...basePayload,
              password: toOptionalString(values.password),
            });

      onSaved(saved);
      onClose();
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
        if (
          DIRECT_FIELD_NAMES.has(key as FormFieldName) &&
          !(isEdit && key === 'password')
        ) {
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

  const currentIsActive = isEdit ? (userQuery.data?.is_active ?? true) : true;

  return (
    <Drawer
      title={isEdit ? 'Edit user' : 'New user'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={isSubmitting}
            disabled={isInitialEditLoading || isEditLoadError}
            onClick={() => form.submit()}
          >
            Save user
          </Button>
        </div>
      }
    >
      {isInitialEditLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            paddingTop: 32,
            paddingBottom: 32,
          }}
        >
          <Spin />
        </div>
      ) : isEditLoadError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load user"
          description={parseApiError(userQuery.error).message}
          action={
            <Button
              size="small"
              loading={userQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && userQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={userQuery.isFetching}
                  onClick={handleReloadStaleRecord}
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

          <Form<UserFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
            <Form.Item
              name="full_name"
              label="Full name"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Full name is required',
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="username"
              label="Username"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Username is required',
                },
              ]}
            >
              <Input autoComplete="off" />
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

            <Form.Item name="phone" label="Phone">
              <Input />
            </Form.Item>

            <Form.Item
              name="role"
              label="Role"
              rules={[{ required: true, message: 'Role is required' }]}
            >
              <Select options={ROLE_OPTIONS} />
            </Form.Item>

            {!isEdit && (
              <Form.Item
                name="password"
                label="Temporary password"
                extra="Optional. If set, the user must change it at login."
              >
                <Input.Password autoComplete="new-password" />
              </Form.Item>
            )}

            <Form.Item
              label="Status"
              extra={
                isEdit
                  ? 'Use Activate or Deactivate on the users list to change status.'
                  : 'New users are created as active.'
              }
            >
              {currentIsActive ? (
                <Tag color="success">Active</Tag>
              ) : (
                <Tag color="default">Inactive</Tag>
              )}
            </Form.Item>
          </Form>
        </Spin>
      )}
    </Drawer>
  );
}
