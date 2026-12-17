import { useEffect, useMemo, useState } from 'react';
import {
  EditOutlined,
  FileTextOutlined,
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
  message,
  notification,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  COMMISSION_BASIS_LABELS,
  useActivateSalesperson,
  useDeactivateSalesperson,
  useSalespersons,
  type CommissionBasis,
  type Salesperson,
} from '../../api/commissions';
import { parseApiError } from '../../api/errors';
import { formatMoney } from '../../utils/format';
import { useDebouncedValue } from '../partners/useDebouncedValue';
import { SalespersonFormDrawer } from './SalespersonFormDrawer';

interface SalespersonsTabProps {
  onOpenStatement: (salespersonId: number) => void;
}

export function SalespersonsTab({ onOpenStatement }: SalespersonsTabProps) {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const activateMutation = useActivateSalesperson();
  const deactivateMutation = useDeactivateSalesperson();

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isPending, isError, error, refetch, isFetching } =
    useSalespersons({
      page,
      page_size: pageSize,
      search: debouncedSearch,
    });

  const handleOpenCreate = () => {
    setEditingId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (id: number) => {
    setEditingId(id);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingId(null);
  };

  const handleSaved = (saved: Salesperson) => {
    messageApi.success('Commission rule saved');
    if (saved.warnings && saved.warnings.length > 0) {
      notificationApi.warning({
        title: 'Saved with warnings',
        description: (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {saved.warnings.map((w, idx) => (
              <li key={`${w.code}-${idx}`}>{w.message}</li>
            ))}
          </ul>
        ),
      });
    }
  };

  const handleDeactivate = async (id: number) => {
    setTogglingId(id);
    try {
      await deactivateMutation.mutateAsync(id);
      await refetch();
      messageApi.success('Salesperson deactivated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleActivate = async (id: number) => {
    setTogglingId(id);
    try {
      await activateMutation.mutateAsync(id);
      await refetch();
      messageApi.success('Salesperson activated');
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingId(null);
    }
  };

  const columns: ColumnsType<Salesperson> = useMemo(
    () => [
      {
        title: 'Salesperson',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'Phone',
        dataIndex: 'phone',
        key: 'phone',
        width: 150,
        render: (value: string | null) => value ?? '-',
      },
      {
        title: 'Basis',
        dataIndex: 'commission_basis',
        key: 'commission_basis',
        width: 220,
        render: (value: CommissionBasis) => COMMISSION_BASIS_LABELS[value],
      },
      {
        title: 'Value',
        key: 'commission_value',
        align: 'right',
        width: 150,
        render: (_, record) =>
          record.commission_basis === 'fixed_per_item'
            ? formatMoney(record.commission_value, { prefix: true })
            : `${record.commission_value}%`,
      },
      {
        title: 'Status',
        dataIndex: 'is_active',
        key: 'is_active',
        width: 120,
        render: (isActive: boolean) =>
          isActive ? (
            <Tag color="success">Active</Tag>
          ) : (
            <Tag color="default">Inactive</Tag>
          ),
      },
      {
        title: 'Actions',
        key: 'actions',
        width: 250,
        render: (_, record) => {
          const isToggling = togglingId === record.id;
          return (
            <Space size={4}>
              <Button
                type="link"
                size="small"
                icon={<FileTextOutlined />}
                onClick={() => onOpenStatement(record.id)}
              >
                Statement
              </Button>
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
                  title="Deactivate this salesperson? Their history stays, but they can no longer be selected on new sales."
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
                  title="Activate this salesperson?"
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
      togglingId,
      deactivateMutation.isPending,
      activateMutation.isPending,
      onOpenStatement,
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
          onSearch={(value) => {
            setSearchInput(value);
            setPage(1);
          }}
          placeholder="Search by salesperson name"
          allowClear
          style={{ width: '100%', maxWidth: 320 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          New commission rule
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
          title="Unable to load commission rules"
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
          <Table<Salesperson>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No commission rules found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} salespersons`,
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

      <SalespersonFormDrawer
        open={drawerOpen}
        salespersonId={editingId}
        onClose={handleCloseDrawer}
        onSaved={handleSaved}
      />
    </div>
  );
}
