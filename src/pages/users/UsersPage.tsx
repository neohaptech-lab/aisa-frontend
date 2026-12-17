import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EditOutlined,
  KeyOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Popconfirm,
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
import { parseApiError } from '../../api/errors';
import {
  useActivateUser,
  useDeactivateUser,
  useUsers,
  type User,
  type UserRole,
} from '../../api/users';
import { ResetPasswordModal } from './ResetPasswordModal';
import { UserFormDrawer } from './UserFormDrawer';

const baseColumns: ColumnsType<User> = [
  {
    title: 'Full name',
    dataIndex: 'full_name',
    key: 'full_name',
  },
  {
    title: 'Username',
    dataIndex: 'username',
    key: 'username',
    width: 160,
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
    width: 220,
    render: (value: string | null | undefined) => value || '-',
  },
  {
    title: 'Phone',
    dataIndex: 'phone',
    key: 'phone',
    width: 150,
    render: (value: string | null | undefined) => value || '-',
  },
  {
    title: 'Role',
    dataIndex: 'role',
    key: 'role',
    width: 140,
    render: (role: UserRole) =>
      role === 'administrator' ? (
        <Tag color="processing">Administrator</Tag>
      ) : (
        <Tag color="default">Operator</Tag>
      ),
  },
  {
    title: 'Status',
    dataIndex: 'is_active',
    key: 'is_active',
    width: 110,
    render: (isActive: boolean) =>
      isActive ? (
        <Tag color="success">Active</Tag>
      ) : (
        <Tag color="default">Inactive</Tag>
      ),
  },
];

export function UsersPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [togglingUserId, setTogglingUserId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<Pick<
    User,
    'id' | 'full_name' | 'username'
  > | null>(null);

  const deactivateMutation = useDeactivateUser();
  const activateMutation = useActivateUser();

  useEffect(() => {
    if (searchInput === debouncedSearch) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput, debouncedSearch]);

  const { data, isPending, isError, error, refetch, isFetching } = useUsers({
    page,
    page_size: pageSize,
    search: debouncedSearch,
  });

  const handleSearchSubmit = (value: string) => {
    setSearchInput(value);
    setDebouncedSearch(value);
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingUserId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (userId: number) => {
    setEditingUserId(userId);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingUserId(null);
  };

  const handleSaved = (savedUser: User) => {
    messageApi.success('User saved');
    if (savedUser.warnings && savedUser.warnings.length > 0) {
      notificationApi.warning({
        title: 'User saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {savedUser.warnings.map((warning, index) => (
              <li key={`${warning.code}-${index}`}>{warning.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const handleDeactivate = useCallback(
    async (userId: number) => {
      setActionError(null);
      setTogglingUserId(userId);
      try {
        await deactivateMutation.mutateAsync(userId);
        await refetch();
        messageApi.success('User deactivated');
      } catch (err) {
        const serverMessage = parseApiError(err).message;
        setActionError(serverMessage);
        messageApi.error(serverMessage);
      } finally {
        setTogglingUserId(null);
      }
    },
    [deactivateMutation, refetch, messageApi],
  );

  const handleActivate = useCallback(
    async (userId: number) => {
      setActionError(null);
      setTogglingUserId(userId);
      try {
        await activateMutation.mutateAsync(userId);
        await refetch();
        messageApi.success('User activated');
      } catch (err) {
        const serverMessage = parseApiError(err).message;
        setActionError(serverMessage);
        messageApi.error(serverMessage);
      } finally {
        setTogglingUserId(null);
      }
    },
    [activateMutation, refetch, messageApi],
  );

  const columns: ColumnsType<User> = useMemo(
    () => [
      ...baseColumns,
      {
        title: 'Actions',
        key: 'actions',
        width: 280,
        render: (_, record) => {
          const isToggling = togglingUserId === record.id;
          return (
            <Space size={4}>
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleOpenEdit(record.id)}
              >
                Edit
              </Button>
              {record.is_active ? (
                <Popconfirm
                  title="Deactivate this user? They will no longer be able to sign in."
                  okText="Deactivate"
                  cancelText="Cancel"
                  okButtonProps={{
                    danger: true,
                    loading: deactivateMutation.isPending && isToggling,
                  }}
                  onConfirm={() => {
                    void handleDeactivate(record.id);
                  }}
                >
                  <Button
                    type="link"
                    size="small"
                    danger
                    loading={deactivateMutation.isPending && isToggling}
                  >
                    Deactivate
                  </Button>
                </Popconfirm>
              ) : (
                <Popconfirm
                  title="Activate this user? They will be able to sign in again."
                  okText="Activate"
                  cancelText="Cancel"
                  okButtonProps={{
                    loading: activateMutation.isPending && isToggling,
                  }}
                  onConfirm={() => {
                    void handleActivate(record.id);
                  }}
                >
                  <Button
                    type="link"
                    size="small"
                    loading={activateMutation.isPending && isToggling}
                  >
                    Activate
                  </Button>
                </Popconfirm>
              )}
              <Button
                type="link"
                size="small"
                icon={<KeyOutlined />}
                onClick={() =>
                  setResetTarget({
                    id: record.id,
                    full_name: record.full_name,
                    username: record.username,
                  })
                }
              >
                Reset password
              </Button>
            </Space>
          );
        },
      },
    ],
    [
      togglingUserId,
      deactivateMutation.isPending,
      activateMutation.isPending,
      handleDeactivate,
      handleActivate,
    ],
  );

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 24 }}
      >
        Users
      </Typography.Title>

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
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onSearch={handleSearchSubmit}
          placeholder="Search by full name or username"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          New user
        </Button>
      </div>

      {actionError && (
        <Alert
          type="error"
          showIcon
          closable
          onClose={() => setActionError(null)}
          style={{ marginBottom: 16 }}
          title={actionError}
        />
      )}

      {isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load users"
          description={parseApiError(error).message}
          action={
            <Button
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
        <Card
          style={{ borderColor: token.colorBorderSecondary }}
          styles={{ body: { padding: 0 } }}
        >
          <Table<User>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No users found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} users`,
              onChange: (nextPage, nextPageSize) => {
                if (nextPageSize !== pageSize) {
                  setPage(1);
                  setPageSize(nextPageSize);
                } else {
                  setPage(nextPage);
                }
              },
            }}
          />
        </Card>
      )}

      <UserFormDrawer
        open={drawerOpen}
        userId={editingUserId}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />

      <ResetPasswordModal
        open={resetTarget !== null}
        user={resetTarget}
        onClose={() => setResetTarget(null)}
        onSuccess={() => {
          messageApi.success('Password reset');
        }}
      />
    </div>
  );
}
