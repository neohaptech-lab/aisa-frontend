import { useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Row,
  Skeleton,
  Statistic,
  Table,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import { useNavigate, useParams } from 'react-router-dom';
import { parseApiError } from '../../api/errors';
import { useStockLedger, type StockLedgerRow } from '../../api/stockLedger';
import { formatDate, formatMoney } from '../../utils/format';
import { ItemSearchSelect } from '../items/ItemSearchSelect';

const columns: ColumnsType<StockLedgerRow> = [
  {
    title: 'Date',
    dataIndex: 'date',
    key: 'date',
    width: 120,
    render: (value: string) => formatDate(value),
  },
  { title: 'Number', dataIndex: 'number', key: 'number', width: 120 },
  { title: 'Source', dataIndex: 'source', key: 'source', width: 110 },
  {
    title: 'Qty in',
    dataIndex: 'quantity_in',
    key: 'quantity_in',
    align: 'right',
    width: 100,
  },
  {
    title: 'Qty out',
    dataIndex: 'quantity_out',
    key: 'quantity_out',
    align: 'right',
    width: 100,
  },
  {
    title: 'Unit cost (Rs)',
    dataIndex: 'unit_cost',
    key: 'unit_cost',
    align: 'right',
    width: 130,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Balance qty',
    dataIndex: 'balance_quantity',
    key: 'balance_quantity',
    align: 'right',
    width: 120,
  },
  {
    title: 'Balance value (Rs)',
    dataIndex: 'balance_value',
    key: 'balance_value',
    align: 'right',
    width: 150,
    render: (value: string) => formatMoney(value),
  },
  {
    title: 'Average cost (Rs)',
    dataIndex: 'average_cost',
    key: 'average_cost',
    align: 'right',
    width: 150,
    render: (value: string) => formatMoney(value),
  },
];

export function StockLedgerPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const params = useParams<{ itemId: string }>();
  const parsedId = Number(params.itemId);
  const itemId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;

  const [range, setRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const from = range?.[0]?.format('YYYY-MM-DD');
  const to = range?.[1]?.format('YYYY-MM-DD');

  const query = useStockLedger(itemId, { from, to });
  const ledger = query.data;

  const summary = [
    { title: 'Opening quantity', value: ledger?.opening_quantity },
    {
      title: 'Opening value (Rs)',
      value: ledger ? formatMoney(ledger.opening_value) : undefined,
    },
    { title: 'Closing quantity', value: ledger?.closing_quantity },
    {
      title: 'Closing value (Rs)',
      value: ledger ? formatMoney(ledger.closing_value) : undefined,
    },
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ width: '100%', maxWidth: 360 }}>
          <ItemSearchSelect
            value={itemId ?? undefined}
            knownItems={ledger ? { [ledger.item.id]: ledger.item } : undefined}
            onChange={(nextId) => navigate(`/stock/ledger/${nextId}`)}
          />
        </div>
        <DatePicker.RangePicker
          format="DD-MMM-YYYY"
          value={range}
          onChange={(value) => setRange(value)}
        />
      </div>

      {itemId === null ? (
        <Alert type="info" showIcon title="Select an item to view its ledger" />
      ) : query.isPending ? (
        <Card style={{ borderColor: token.colorBorderSecondary }}>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : query.isError || !ledger ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load stock ledger"
          description={parseApiError(query.error).message}
          action={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <>
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            {summary.map((entry) => (
              <Col key={entry.title} xs={24} sm={12} lg={6}>
                <Card style={{ borderColor: token.colorBorderSecondary }}>
                  <Statistic title={entry.title} value={entry.value ?? '-'} />
                </Card>
              </Col>
            ))}
          </Row>
          <Card
            style={{ borderColor: token.colorBorderSecondary }}
            styles={{ body: { padding: 0 } }}
          >
            <Table<StockLedgerRow>
              rowKey={(row, index) => `${row.number}-${index}`}
              columns={columns}
              dataSource={ledger.rows}
              loading={query.isFetching}
              pagination={false}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: 'No stock movements found' }}
            />
          </Card>
        </>
      )}
    </div>
  );
}
