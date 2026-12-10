import { useEffect, useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Input,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { parseApiError, useParties, type Party } from '../../api';
import { formatMoney } from '../../utils/format';

function getPartyTypeLabels(party: Party): string[] {
  const labels: string[] = [];
  if (party.is_customer) {
    labels.push('Customer');
  }
  if (party.is_supplier) {
    labels.push('Supplier');
  }
  if (party.is_loan_party) {
    labels.push('Loan party');
  }
  return labels;
}

const columns: ColumnsType<Party> = [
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
  },
  {
    title: 'Type',
    key: 'type',
    width: 220,
    render: (_, record) => {
      const labels = getPartyTypeLabels(record);
      if (labels.length === 0) {
        return '-';
      }
      return (
        <Space size={4} wrap>
          {labels.map((label) => (
            <Tag key={label} style={{ margin: 0 }}>
              {label}
            </Tag>
          ))}
        </Space>
      );
    },
  },
  {
    title: 'Phone',
    dataIndex: 'phone',
    key: 'phone',
    width: 140,
    render: (value: string | null) => value ?? '-',
  },
  {
    title: 'CNIC',
    dataIndex: 'cnic',
    key: 'cnic',
    width: 160,
    render: (value: string | null) => value ?? '-',
  },
  {
    title: 'Receivable (Rs)',
    dataIndex: ['balances', 'receivable'],
    key: 'receivable',
    align: 'right',
    width: 140,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Payable (Rs)',
    dataIndex: ['balances', 'payable'],
    key: 'payable',
    align: 'right',
    width: 140,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Net balance (Rs)',
    key: 'net_balance',
    align: 'right',
    width: 160,
    render: (_, record) => {
      const side = record.balances.net_side === 'debit' ? 'Dr' : 'Cr';
      return `${formatMoney(record.balances.net)} ${side}`;
    },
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

export function PartiesPage() {
  const { token } = theme.useToken();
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
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput, debouncedSearch]);

  const { data, isPending, isError, error, refetch, isFetching } = useParties({
    page,
    page_size: pageSize,
    search: debouncedSearch,
  });

  const handleSearchSubmit = (value: string) => {
    setSearchInput(value);
    setDebouncedSearch(value);
    setPage(1);
  };

  return (
    <div>
      <Typography.Title
        level={2}
        style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 24 }}
      >
        Parties
      </Typography.Title>

      <div style={{ marginBottom: 16 }}>
        <Input.Search
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onSearch={handleSearchSubmit}
          placeholder="Search by name, code, phone or CNIC"
          allowClear
          style={{ width: '100%', maxWidth: 360 }}
        />
      </div>

      {isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : isError || !data ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load parties"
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
          <Table<Party>
            rowKey="id"
            columns={columns}
            dataSource={data.items}
            loading={isFetching}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'No parties found' }}
            pagination={{
              current: data.page,
              pageSize: data.page_size,
              total: data.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '25', '50', '100'],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} parties`,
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
    </div>
  );
}
