import { useEffect, useState } from 'react';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Popconfirm,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError } from '../../api/errors';
import {
  useActivatePartner,
  useDeactivatePartner,
  usePartners,
  type Partner,
} from '../../api/partners';
import { PartnerFormDrawer } from './PartnerFormDrawer';
import { useDebouncedValue } from './useDebouncedValue';

type StatusFilter = 'all' | 'active' | 'inactive';

export function PartnersTab() {
  const { token } = theme.useToken();
  const [messageApi, messageHolder] = message.useMessage();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput, 400);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const activateMutation = useActivatePartner();
  const deactivateMutation = useDeactivatePartner();

  useEffect(() => {
    setPage(1);
  }, [search]);

  const { data, isPending, isError, error, refetch, isFetching } = usePartners({
    page,
    page_size: pageSize,
    search,
    ...(status === 'all' ? {} : { is_active: status === 'active' }),
  });

  const toggle = async (partner: Partner) => {
    setTogglingId(partner.id);
    try {
      if (partner.is_active) {
        await deactivateMutation.mutateAsync(partner.id);
        messageApi.success('Partner deactivated');
      } else {
        await activateMutation.mutateAsync(partner.id);
        messageApi.success('Partner activated');
      }
    } catch (err) {
      messageApi.error(parseApiError(err).message);
    } finally {
      setTogglingId(null);
    }
  };

  const columns: ColumnsType<Partner> = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    {
      title: 'CNIC',
      dataIndex: 'cnic',
      key: 'cnic',
      width: 160,
      render: (value: string | null) => value ?? '-',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      width: 140,
      render: (value: string | null) => value ?? '-',
    },
    {
      title: 'Share (%)',
      dataIndex: 'share_percent',
      key: 'share_percent',
      align: 'right',
      width: 110,
    },
    {
      title: 'Capital account',
      key: 'capital_account',
      render: (_, r) => `${r.capital_account.code} - ${r.capital_account.name}`,
    },
    {
      title: 'Drawings account',
      key: 'drawings_account',
      render: (_, r) =>
        `${r.drawings_account.code} - ${r.drawings_account.name}`,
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
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_, record) => {
        const busy = togglingId === record.id;
        return (
          <Space size={4}>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setEditingId(record.id);
                setDrawerOpen(true);
              }}
            >
              Edit
            </Button>
            <Popconfirm
              title={
                record.is_active
                  ? 'Deactivate this partner? Their share must be 0 first.'
                  : 'Activate this partner?'
              }
              okText={record.is_active ? 'Deactivate' : 'Activate'}
              cancelText="Cancel"
              okButtonProps={{ danger: record.is_active }}
              onConfirm={() => {
                void toggle(record);
              }}
            >
              <Button type="link" size="small" danger={record.is_active} loading={busy}>
                {record.is_active ? 'Deactivate' : 'Activate'}
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      {messageHolder}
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
        <Space wrap size={12}>
          <Input.Search
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onSearch={(value) => {
              setSearchInput(value);
              setPage(1);
            }}
            placeholder="Search by name or phone"
            allowClear
            style={{ width: 300 }}
          />
          <Select<StatusFilter>
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            style={{ width: 140 }}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingId(null);
            setDrawerOpen(true);
          }}
        >
          New partner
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
          title="Unable to load partners"
          description={parseApiError(error).message}
          action={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={isFetching}
              onClick={() => void refetch()}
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
          <Table<Partner>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No partners found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} partners`,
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

      <PartnerFormDrawer
        open={drawerOpen}
        partnerId={editingId}
        onClose={() => {
          setDrawerOpen(false);
          setEditingId(null);
        }}
        onSaved={() => messageApi.success('Partner saved')}
      />
    </div>
  );
}
