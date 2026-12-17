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
  useActivateItemSet,
  useDeactivateItemSet,
  useItemSets,
  type ItemSet,
  type ItemSetLine,
} from '../../api/itemSets';
import { ItemSetFormDrawer } from './ItemSetFormDrawer';

const lineColumns: ColumnsType<ItemSetLine> = [
  {
    title: 'Item',
    key: 'item',
    render: (_, line) =>
      line.item ? `${line.item.code} - ${line.item.name}` : `#${line.item_id}`,
  },
  {
    title: 'Quantity',
    dataIndex: 'quantity',
    key: 'quantity',
    align: 'right',
    width: 140,
  },
];

const baseColumns: ColumnsType<ItemSet> = [
  {
    title: 'Code',
    dataIndex: 'code',
    key: 'code',
    width: 150,
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Lines',
    dataIndex: 'lines',
    key: 'lines_count',
    align: 'right',
    width: 100,
    render: (lines: ItemSetLine[] | undefined) => lines?.length ?? 0,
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

export function ItemSetsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingSetId, setEditingSetId] = useState<number | null>(null);
  const [togglingSetId, setTogglingSetId] = useState<number | null>(null);

  const deactivateMutation = useDeactivateItemSet();
  const activateMutation = useActivateItemSet();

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

  const { data, isPending, isError, error, refetch, isFetching } = useItemSets(
    {
      page,
      page_size: pageSize,
      search: debouncedSearch,
    },
  );

  const handleSearchSubmit = (value: string) => {
    setSearchInput(value);
    setDebouncedSearch(value);
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingSetId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (setId: number) => {
    setEditingSetId(setId);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingSetId(null);
  };

  const handleSaved = (savedSet: ItemSet) => {
    messageApi.success('Item set saved');
    if (savedSet.warnings && savedSet.warnings.length > 0) {
      notificationApi.warning({
        title: 'Item set saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {savedSet.warnings.map((warning, index) => (
              <li key={`${warning.code}-${index}`}>{warning.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const handleDeactivate = async (setId: number) => {
    setTogglingSetId(setId);
    try {
      await deactivateMutation.mutateAsync(setId);
      await refetch();
      messageApi.success('Item set deactivated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingSetId(null);
    }
  };

  const handleActivate = async (setId: number) => {
    setTogglingSetId(setId);
    try {
      await activateMutation.mutateAsync(setId);
      await refetch();
      messageApi.success('Item set activated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingSetId(null);
    }
  };

  const columns: ColumnsType<ItemSet> = useMemo(
    () => [
      ...baseColumns,
      {
        title: 'Actions',
        key: 'actions',
        width: 170,
        render: (_, record) => {
          const isToggling = togglingSetId === record.id;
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
                  title="Deactivate this item set? Its history stays, but it can no longer be used in new entries."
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
                  title="Activate this item set?"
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
    [togglingSetId, deactivateMutation.isPending, activateMutation.isPending],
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
          placeholder="Search by code or name"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          New item set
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
          title="Unable to load item sets"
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
          <Table<ItemSet>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No item sets found' }}
            expandable={{
              rowExpandable: (record) => (record.lines?.length ?? 0) > 0,
              expandedRowRender: (record) => (
                <Table<ItemSetLine>
                  size="small"
                  pagination={false}
                  rowKey={(line, index) => `${line.item_id}-${index}`}
                  columns={lineColumns}
                  dataSource={record.lines ?? []}
                />
              ),
            }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} item sets`,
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

      <ItemSetFormDrawer
        open={drawerOpen}
        itemSetId={editingSetId}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />
    </div>
  );
}
