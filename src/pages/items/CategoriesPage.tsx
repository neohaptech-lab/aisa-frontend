import { useEffect, useMemo, useState } from 'react';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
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
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  useActivateCategory,
  useCategories,
  useDeactivateCategory,
  type Category,
} from '../../api/categories';
import { parseApiError } from '../../api/errors';
import { CategoryFormDrawer } from './CategoryFormDrawer';

const baseColumns: ColumnsType<Category> = [
  {
    title: 'Prefix',
    dataIndex: 'prefix',
    key: 'prefix',
    width: 120,
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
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

export function CategoriesPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(
    null,
  );
  const [togglingCategoryId, setTogglingCategoryId] = useState<number | null>(
    null,
  );

  const deactivateMutation = useDeactivateCategory();
  const activateMutation = useActivateCategory();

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

  const { data, isPending, isError, error, refetch, isFetching } =
    useCategories({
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
    setEditingCategoryId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (categoryId: number) => {
    setEditingCategoryId(categoryId);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingCategoryId(null);
  };

  const handleSaved = (savedCategory: Category) => {
    messageApi.success('Category saved');
    if (savedCategory.warnings && savedCategory.warnings.length > 0) {
      notificationApi.warning({
        title: 'Category saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {savedCategory.warnings.map((warning, index) => (
              <li key={`${warning.code}-${index}`}>{warning.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const handleDeactivate = async (categoryId: number) => {
    setTogglingCategoryId(categoryId);
    try {
      await deactivateMutation.mutateAsync(categoryId);
      await refetch();
      messageApi.success('Category deactivated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingCategoryId(null);
    }
  };

  const handleActivate = async (categoryId: number) => {
    setTogglingCategoryId(categoryId);
    try {
      await activateMutation.mutateAsync(categoryId);
      await refetch();
      messageApi.success('Category activated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingCategoryId(null);
    }
  };

  const columns: ColumnsType<Category> = useMemo(
    () => [
      ...baseColumns,
      {
        title: 'Actions',
        key: 'actions',
        width: 170,
        render: (_, record) => {
          const isToggling = togglingCategoryId === record.id;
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
                  title="Deactivate this category? Its history stays, but it can no longer be used in new entries."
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
                  title="Activate this category?"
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
            </Space>
          );
        },
      },
    ],
    [
      togglingCategoryId,
      deactivateMutation.isPending,
      activateMutation.isPending,
    ],
  );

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
          marginBottom: 16,
        }}
      >
        <Input.Search
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onSearch={handleSearchSubmit}
          placeholder="Search by name or prefix"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          New category
        </Button>
      </div>

      {isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load categories"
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
        <Card
          style={{ borderColor: token.colorBorderSecondary }}
          styles={{ body: { padding: 0 } }}
        >
          <Table<Category>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No categories found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} categories`,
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

      <CategoryFormDrawer
        open={drawerOpen}
        categoryId={editingCategoryId}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />
    </div>
  );
}
