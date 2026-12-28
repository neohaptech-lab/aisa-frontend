import { useEffect, useMemo, useState } from 'react';
import { EditOutlined, PlusOutlined, ReloadOutlined, UploadOutlined } from '@ant-design/icons';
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
import { Link } from 'react-router-dom';
import { parseApiError } from '../../api/errors';
import {
  useActivateItem,
  useDeactivateItem,
  useItems,
  type Item,
} from '../../api/items';
import { formatMoney } from '../../utils/format';
import { ItemFormDrawer } from './ItemFormDrawer';
import { ItemPriceHistoryDrawer } from './ItemPriceHistoryDrawer';

const baseColumns: ColumnsType<Item> = [
  {
    title: 'Code',
    dataIndex: 'code',
    key: 'code',
    width: 110,
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
    render: (name: string, record) => {
      const secondaryParts = [record.brand, record.model]
        .map((part) => part?.trim())
        .filter((part): part is string => Boolean(part));
      const subtitle = secondaryParts.join(' · ');

      return (
        <div>
          <div>{name}</div>
          {subtitle ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {subtitle}
            </Typography.Text>
          ) : null}
        </div>
      );
    },
  },
  {
    title: 'Category',
    dataIndex: ['category', 'name'],
    key: 'category',
    width: 150,
    render: (value: string | undefined) => value ?? '-',
  },
  {
    title: 'Unit',
    dataIndex: ['unit', 'short_name'],
    key: 'unit',
    width: 90,
    render: (value: string | undefined) => value ?? '-',
  },
  {
    title: 'Purchase price (Rs)',
    dataIndex: 'purchase_price',
    key: 'purchase_price',
    align: 'right',
    width: 150,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Sale price (Rs)',
    dataIndex: 'sale_price',
    key: 'sale_price',
    align: 'right',
    width: 140,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Min stock',
    dataIndex: 'min_stock',
    key: 'min_stock',
    align: 'right',
    width: 110,
    render: (value: string) => value ?? '-',
  },
  {
    title: 'In stock',
    key: 'stock_quantity',
    align: 'right',
    width: 180,
    render: (_, record) => (
      <Space size={8} align="center">
        <span>{record.stock_quantity}</span>
        {record.is_low_stock ? (
          <Tag color="warning" style={{ margin: 0 }}>
            Low stock
          </Tag>
        ) : null}
      </Space>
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

export function ItemsPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [togglingItemId, setTogglingItemId] = useState<number | null>(null);
  const [priceHistoryItem, setPriceHistoryItem] = useState<Item | null>(null);

  const deactivateMutation = useDeactivateItem();
  const activateMutation = useActivateItem();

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

  const { data, isPending, isError, error, refetch, isFetching } = useItems({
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
    setEditingItemId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (itemId: number) => {
    setEditingItemId(itemId);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingItemId(null);
  };

  const handleSaved = (savedItem: Item) => {
    messageApi.success('Item saved');
    if (savedItem.warnings && savedItem.warnings.length > 0) {
      notificationApi.warning({
        title: 'Item saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {savedItem.warnings.map((warning, index) => (
              <li key={`${warning.code}-${index}`}>{warning.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const handleDeactivate = async (itemId: number) => {
    setTogglingItemId(itemId);
    try {
      await deactivateMutation.mutateAsync(itemId);
      await refetch();
      messageApi.success('Item deactivated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingItemId(null);
    }
  };

  const handleActivate = async (itemId: number) => {
    setTogglingItemId(itemId);
    try {
      await activateMutation.mutateAsync(itemId);
      await refetch();
      messageApi.success('Item activated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingItemId(null);
    }
  };

  const columns: ColumnsType<Item> = useMemo(
    () => [
      ...baseColumns,
      {
        title: 'Actions',
        key: 'actions',
        width: 330,
        render: (_, record) => {
          const isToggling = togglingItemId === record.id;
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
              <Link to={`/stock/ledger/${record.id}`}>Ledger</Link>
              <Button
                type="link"
                size="small"
                onClick={() => setPriceHistoryItem(record)}
              >
                Price history
              </Button>
              {record.is_active ? (
                <Popconfirm
                  title="Deactivate this item? Its history stays, but it can no longer be used in new entries."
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
                  title="Activate this item?"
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
      togglingItemId,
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
          placeholder="Search by code, name, brand or model"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />

        <Space size={8}>
          <Link to="/items/import">
            <Button icon={<UploadOutlined />}>Import items</Button>
          </Link>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenCreate}
          >
            New item
          </Button>
        </Space>
      </div>

      {isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load items"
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
          <Table<Item>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No items found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} items`,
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

      <ItemFormDrawer
        open={drawerOpen}
        itemId={editingItemId}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />
      <ItemPriceHistoryDrawer
        itemId={priceHistoryItem?.id ?? null}
        itemName={priceHistoryItem?.name}
        onClose={() => setPriceHistoryItem(null)}
      />
    </div>
  );
}
