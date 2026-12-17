import { useEffect, useState } from 'react';
import { MinusCircleOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Popconfirm,
  Skeleton,
  Tag,
  Typography,
  message,
  theme,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { parseApiError } from '../../api/errors';
import {
  useOpeningStock,
  usePostOpeningStock,
  useSaveOpeningStock,
  type OpeningStock,
} from '../../api/openingStock';
import type { Ref } from '../../api/types';
import { formatDate, formatMoney } from '../../utils/format';
import { ItemSearchSelect } from '../items/ItemSearchSelect';
import { applyApiFieldErrors } from './applyFieldErrors';

const MONEY_REGEX = /^-?\d{1,12}(\.\d{1,2})?$/;
const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;

interface LineValues {
  item_id?: number;
  quantity?: string;
  unit_cost?: string;
  value?: string;
}

interface FormValues {
  as_on: Dayjs;
  lines: LineValues[];
}

/** Shows a value supplied by the API (injected by Form.Item), never calculated. */
function ApiMoney({ value }: { value?: string }) {
  return (
    <div style={{ textAlign: 'right', lineHeight: '32px' }}>
      {value ? formatMoney(value) : '-'}
    </div>
  );
}

function toFormValues(data: OpeningStock): FormValues {
  return {
    as_on: dayjs(data.as_on),
    lines: data.lines.map((line) => ({
      item_id: line.item_id,
      quantity: line.quantity,
      unit_cost: line.unit_cost,
      value: line.value,
    })),
  };
}

export function OpeningStockPage() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [form] = Form.useForm<FormValues>();

  const query = useOpeningStock();
  const saveMutation = useSaveOpeningStock();
  const postMutation = usePostOpeningStock();

  const [formError, setFormError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);

  const data = query.data;
  const isDraft = data?.status === 'draft';

  useEffect(() => {
    if (data) {
      form.setFieldsValue(toFormValues(data));
      setFormError(null);
      setStale(false);
    }
  }, [data, query.dataUpdatedAt, form]);

  const knownItems: Record<number, Ref> = {};
  for (const line of data?.lines ?? []) {
    knownItems[line.item_id] = line.item;
  }

  const handleError = (error: unknown) => {
    const parsed = parseApiError(error);
    if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
      setStale(true);
      return;
    }
    setFormError(applyApiFieldErrors(form, error, ['as_on', 'lines']));
  };

  const handleSave = async (values: FormValues) => {
    if (!data) {
      return;
    }
    setFormError(null);
    setStale(false);
    try {
      await saveMutation.mutateAsync({
        as_on: values.as_on.format('YYYY-MM-DD'),
        lines: values.lines.map((line) => ({
          item_id: line.item_id as number,
          quantity: (line.quantity ?? '').trim(),
          unit_cost: (line.unit_cost ?? '').trim(),
        })),
        version: data.version,
      });
      void messageApi.success('Draft saved');
    } catch (error) {
      handleError(error);
    }
  };

  const handlePost = async () => {
    setFormError(null);
    try {
      await postMutation.mutateAsync();
      void messageApi.success('Opening stock posted');
    } catch (error) {
      handleError(error);
    }
  };

  if (query.isPending) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (query.isError || !data) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load opening stock"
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
    );
  }

  const header = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 24,
        marginBottom: 16,
      }}
    >
      <div>
        <Typography.Text type="secondary">As on </Typography.Text>
        {isDraft ? (
          <Form.Item
            name="as_on"
            noStyle
            rules={[{ required: true, message: 'Date is required' }]}
          >
            <DatePicker format="DD-MMM-YYYY" allowClear={false} />
          </Form.Item>
        ) : (
          <Typography.Text strong>{formatDate(data.as_on)}</Typography.Text>
        )}
      </div>
      <div>
        {isDraft ? (
          <Tag color="warning" style={{ margin: 0 }}>
            Draft
          </Tag>
        ) : (
          <Tag color="success" style={{ margin: 0 }}>
            Posted
          </Tag>
        )}
      </div>
      <div>
        <Typography.Text type="secondary">Total value (Rs) </Typography.Text>
        <Typography.Text strong>{formatMoney(data.total_value)}</Typography.Text>
      </div>
    </div>
  );

  if (!isDraft) {
    return (
      <Card style={{ borderColor: token.colorBorderSecondary }}>
        {header}
        <Form form={form} layout="vertical" disabled>
          <LinesTable readOnly knownItems={knownItems} />
        </Form>
      </Card>
    );
  }

  return (
    <Card style={{ borderColor: token.colorBorderSecondary }}>
      {messageContextHolder}

      {stale && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title="This record was changed by someone else. Reload and try again."
          action={
            <Button
              size="small"
              loading={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            >
              Reload
            </Button>
          }
        />
      )}
      {formError && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={formError}
        />
      )}

      <Form<FormValues>
        form={form}
        layout="vertical"
        onFinish={(values) => {
          void handleSave(values);
        }}
      >
        {header}
        <LinesTable knownItems={knownItems} />

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            marginTop: 24,
          }}
        >
          <Button
            htmlType="submit"
            loading={saveMutation.isPending}
            disabled={postMutation.isPending}
          >
            Save draft
          </Button>
          <Popconfirm
            title="Post opening stock to Inventory? It cannot be edited afterwards."
            okText="Post opening stock"
            cancelText="Cancel"
            onConfirm={() => {
              void handlePost();
            }}
          >
            <Button
              type="primary"
              loading={postMutation.isPending}
              disabled={saveMutation.isPending}
            >
              Post opening stock
            </Button>
          </Popconfirm>
        </div>
      </Form>
    </Card>
  );
}

interface LinesTableProps {
  readOnly?: boolean;
  knownItems: Record<number, Ref>;
}

function LinesTable({ readOnly = false, knownItems }: LinesTableProps) {
  return (
    <Form.List name="lines">
      {(fields, { add, remove }) => (
        <>
          {fields.length > 0 && (
            <div
              style={{
                display: 'flex',
                gap: 8,
                marginBottom: 8,
                fontWeight: 600,
              }}
            >
              <div style={{ flex: 1 }}>Item</div>
              <div style={{ width: 110 }}>Quantity</div>
              <div style={{ width: 140 }}>Unit cost (Rs)</div>
              <div style={{ width: 140, textAlign: 'right' }}>Value (Rs)</div>
              {!readOnly && <div style={{ width: 32 }} />}
            </div>
          )}
          {fields.length === 0 && readOnly && (
            <Typography.Text type="secondary">No lines</Typography.Text>
          )}
          {fields.map((field) => (
            <div
              key={field.key}
              style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}
            >
              <Form.Item
                name={[field.name, 'item_id']}
                rules={[{ required: true, message: 'Item is required' }]}
                style={{ flex: 1, minWidth: 0 }}
              >
                <ItemSearchSelect knownItems={knownItems} active={!readOnly} />
              </Form.Item>
              <Form.Item
                name={[field.name, 'quantity']}
                rules={[
                  { required: true, whitespace: true, message: 'Required' },
                  {
                    validator: async (_, value: string | undefined) => {
                      const trimmed = value?.trim() ?? '';
                      if (trimmed && !QUANTITY_REGEX.test(trimmed)) {
                        throw new Error('Up to 2 decimals');
                      }
                    },
                  },
                ]}
                style={{ width: 110 }}
              >
                <Input inputMode="decimal" />
              </Form.Item>
              <Form.Item
                name={[field.name, 'unit_cost']}
                rules={[
                  { required: true, whitespace: true, message: 'Required' },
                  {
                    validator: async (_, value: string | undefined) => {
                      const trimmed = value?.trim() ?? '';
                      if (trimmed && !MONEY_REGEX.test(trimmed)) {
                        throw new Error('Up to 2 decimals');
                      }
                    },
                  },
                ]}
                style={{ width: 140 }}
              >
                <Input inputMode="decimal" />
              </Form.Item>
              <Form.Item
                name={[field.name, 'value']}
                style={{ width: 140 }}
              >
                <ApiMoney />
              </Form.Item>
              {!readOnly && (
                <Button
                  type="text"
                  aria-label="Remove line"
                  icon={<MinusCircleOutlined />}
                  onClick={() => remove(field.name)}
                />
              )}
            </div>
          ))}
          {!readOnly && (
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              onClick={() => add({})}
              block
            >
              Add line
            </Button>
          )}
        </>
      )}
    </Form.List>
  );
}
