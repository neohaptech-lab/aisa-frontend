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
import { parseApiError } from '../../api/errors';
import {
  useActivateUnit,
  useDeactivateUnit,
  useUnits,
  type Unit,
} from '../../api/units';
import { UnitFormDrawer } from './UnitFormDrawer';

const baseColumns: ColumnsType<Unit> = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Short name',
    dataIndex: 'short_name',
    key: 'short_name',
    width: 150,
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

export function UnitsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUnitId, setEditingUnitId] = useState<number | null>(null);
  const [togglingUnitId, setTogglingUnitId] = useState<number | null>(null);

  const deactivateMutation = useDeactivateUnit();
  const activateMutation = useActivateUnit();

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

  const { data, isPending, isError, error, refetch, isFetching } = useUnits({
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
    setEditingUnitId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (unitId: number) => {
    setEditingUnitId(unitId);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingUnitId(null);
  };

  const handleSaved = (savedUnit: Unit) => {
    messageApi.success('Unit saved');
    if (savedUnit.warnings && savedUnit.warnings.length > 0) {
      notificationApi.warning({
        title: 'Unit saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {savedUnit.warnings.map((warning, index) => (
              <li key={`${warning.code}-${index}`}>{warning.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const handleDeactivate = async (unitId: number) => {
    setTogglingUnitId(unitId);
    try {
      await deactivateMutation.mutateAsync(unitId);
      await refetch();
      messageApi.success('Unit deactivated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingUnitId(null);
    }
  };

  const handleActivate = async (unitId: number) => {
    setTogglingUnitId(unitId);
    try {
      await activateMutation.mutateAsync(unitId);
      await refetch();
      messageApi.success('Unit activated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingUnitId(null);
    }
  };

  const columns: ColumnsType<Unit> = useMemo(
    () => [
      ...baseColumns,
      {
        title: 'Actions',
        key: 'actions',
        width: 170,
        render: (_, record) => {
          const isToggling = togglingUnitId === record.id;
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
                  title="Deactivate this unit? Its history stays, but it can no longer be used in new entries."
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
                  title="Activate this unit?"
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
    [togglingUnitId, deactivateMutation.isPending, activateMutation.isPending],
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
          placeholder="Search by name or short name"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          New unit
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
          title="Unable to load units"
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
          <Table<Unit>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No units found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} units`,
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

      <UnitFormDrawer
        open={drawerOpen}
        unitId={editingUnitId}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />
    </div>
  );
}
