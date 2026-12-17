import { useEffect, useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Table,
  Tabs,
  Tag,
  Typography,
  theme,
} from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { Link } from 'react-router-dom';
import { parseApiError, useItems, type Item } from '../../api';
import { useLowStock } from '../../api/stock';
import { formatMoney } from '../../utils/format';

const columns: ColumnsType<Item> = [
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
    title: 'In stock',
    key: 'stock_quantity',
    align: 'right',
    width: 140,
    render: (_, record) =>
      record.unit?.short_name
        ? `${record.stock_quantity} ${record.unit.short_name}`
        : record.stock_quantity,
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
    title: 'Average cost (Rs)',
    dataIndex: 'average_cost',
    key: 'average_cost',
    align: 'right',
    width: 150,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Stock value (Rs)',
    dataIndex: 'stock_value',
    key: 'stock_value',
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
    title: 'Status',
    dataIndex: 'is_low_stock',
    key: 'status',
    width: 110,
    render: (isLowStock: boolean) =>
      isLowStock ? (
        <Tag color="warning" style={{ margin: 0 }}>
          Low stock
        </Tag>
      ) : null,
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 90,
    render: (_, record) => (
      <Link to={`/stock/ledger/${record.id}`}>Ledger</Link>
    ),
  },
];

interface StockTableStateProps {
  isPending: boolean;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
  onRetry: () => void;
  errorTitle: string;
  data: Item[] | undefined;
  emptyText: string;
  pagination: false | TablePaginationConfig;
}

function StockTableState({
  isPending,
  isError,
  error,
  isFetching,
  onRetry,
  errorTitle,
  data,
  emptyText,
  pagination,
}: StockTableStateProps) {
  const { token } = theme.useToken();

  if (isPending) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Alert
        type="error"
        showIcon
        title={errorTitle}
        description={parseApiError(error).message}
        action={
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            loading={isFetching}
            onClick={onRetry}
          >
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <Card
      style={{ borderColor: token.colorBorderSecondary }}
      styles={{ body: { padding: 0 } }}
    >
      <Table<Item>
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={isFetching}
        scroll={{ x: 'max-content' }}
        locale={{ emptyText }}
        pagination={pagination}
      />
    </Card>
  );
}

export function StockPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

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

  const allItemsQuery = useItems({
    page,
    page_size: pageSize,
    search: debouncedSearch,
  });

  const lowStockQuery = useLowStock();

  const handleSearchSubmit = (value: string) => {
    setSearchInput(value);
    setDebouncedSearch(value);
    setPage(1);
  };

  const lowStockCount = lowStockQuery.data?.length ?? 0;

  const allItemsContent = (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Input.Search
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onSearch={handleSearchSubmit}
          placeholder="Search by code, name, brand or model"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
      </div>

      <StockTableState
        isPending={allItemsQuery.isPending}
        isError={allItemsQuery.isError}
        error={allItemsQuery.error}
        isFetching={allItemsQuery.isFetching}
        onRetry={() => {
          void allItemsQuery.refetch();
        }}
        errorTitle="Unable to load items"
        data={allItemsQuery.data?.items}
        emptyText="No items found"
        pagination={
          allItemsQuery.data
            ? {
                current: allItemsQuery.data.page,
                pageSize: allItemsQuery.data.page_size,
                total: allItemsQuery.data.total,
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
              }
            : false
        }
      />
    </div>
  );

  const lowStockContent = (
    <StockTableState
      isPending={lowStockQuery.isPending}
      isError={lowStockQuery.isError}
      error={lowStockQuery.error}
      isFetching={lowStockQuery.isFetching}
      onRetry={() => {
        void lowStockQuery.refetch();
      }}
      errorTitle="Unable to load low stock items"
      data={lowStockQuery.data}
      emptyText="No items are below minimum stock"
      pagination={false}
    />
  );

  return (
    <div>
      <Tabs
        defaultActiveKey="all"
        items={[
          {
            key: 'all',
            label: 'All items',
            children: allItemsContent,
          },
          {
            key: 'low',
            label: `Low stock (${lowStockCount})`,
            children: lowStockContent,
          },
        ]}
      />
    </div>
  );
}
