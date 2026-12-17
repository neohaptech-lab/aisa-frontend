import { useEffect, useMemo, useState } from 'react';
import {
  MinusCircleOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  Select,
  Spin,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useCategories } from '../../api/categories';
import { parseApiError } from '../../api/errors';
import {
  useCreateStockCount,
  useStockCount,
  useUpdateStockCount,
  type StockCount,
} from '../../api/stockCounts';
import type { Ref } from '../../api/types';
import { ItemSearchSelect } from '../items/ItemSearchSelect';
import { applyApiFieldErrors } from './applyFieldErrors';

const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;

interface LineValues {
  item_id?: number;
  counted_quantity?: string;
}

interface FormValues {
  date: Dayjs;
  category_id?: number | null;
  lines: LineValues[];
}

interface Props {
  open: boolean;
  /** null = create a new count, number = edit that count */
  countId: number | null;
  onClose: () => void;
  onSaved: (count: StockCount) => void;
}

export function StockCountFormDrawer({
  open,
  countId,
  onClose,
  onSaved,
}: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [version, setVersion] = useState<number | null>(null);
  const isEdit = countId !== null;

  const createMutation = useCreateStockCount();
  const updateMutation = useUpdateStockCount();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const countQuery = useStockCount(countId, open && isEdit);
  const categoriesQuery = useCategories(
    open ? { page: 1, page_size: 100 } : {},
  );

  const categoryOptions = (categoriesQuery.data?.items ?? []).map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const knownItems = useMemo(() => {
    const map: Record<number, Ref> = {};
    for (const line of countQuery.data?.lines ?? []) {
      map[line.item_id] = line.item;
    }
    return map;
  }, [countQuery.data]);

  useEffect(() => {
    if (!open) {
      return;
    }
    setFormError(null);
    setIsStale(false);
    if (!isEdit) {
      form.resetFields();
      form.setFieldsValue({ date: dayjs(), lines: [{}] });
      setVersion(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    const count = countQuery.data;
    if (!open || !isEdit || !count) {
      return;
    }
    form.resetFields();
    form.setFieldsValue({
      date: dayjs(count.date),
      lines:
        count.lines.length > 0
          ? count.lines.map((line) => ({
              item_id: line.item_id,
              counted_quantity: line.counted_quantity,
            }))
          : [{}],
    });
    setVersion(count.version);
  }, [open, isEdit, countQuery.data, form]);

  const handleReload = () => {
    setIsStale(false);
    setFormError(null);
    void countQuery.refetch();
  };

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    const payload = {
      date: values.date.format('YYYY-MM-DD'),
      category_id: values.category_id ?? null,
      lines: values.lines.map((line) => ({
        item_id: line.item_id as number,
        counted_quantity: (line.counted_quantity ?? '').trim(),
      })),
    };
    try {
      const saved = isEdit
        ? await updateMutation.mutateAsync({
            id: countId,
            data: { ...payload, version: version as number },
          })
        : await createMutation.mutateAsync(payload);
      onSaved(saved);
      onClose();
    } catch (error) {
      if (parseApiError(error).code === 'STALE_VERSION') {
        setIsStale(true);
        return;
      }
      setFormError(
        applyApiFieldErrors(form, error, ['date', 'category_id', 'lines']),
      );
    }
  };

  const loadingEdit = isEdit && countQuery.isPending;
  const loadFailed = isEdit && !loadingEdit && (countQuery.isError || !countQuery.data);

  return (
    <Drawer
      title={isEdit ? 'Edit count' : 'New count'}
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={isSaving}
            disabled={loadingEdit || loadFailed}
            onClick={() => form.submit()}
          >
            Save count
          </Button>
        </div>
      }
    >
      {isStale && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title="This record was changed by someone else. Reload and try again."
          action={
            <Button size="small" icon={<ReloadOutlined />} onClick={handleReload}>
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
      {loadingEdit && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      )}
      {loadFailed && (
        <Alert
          type="error"
          showIcon
          title="Unable to load stock count"
          description={parseApiError(countQuery.error).message}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              loading={countQuery.isFetching}
              onClick={handleReload}
            >
              Retry
            </Button>
          }
        />
      )}

      <Form<FormValues>
        form={form}
        layout="vertical"
        hidden={loadingEdit || loadFailed}
        onFinish={(values) => {
          void handleFinish(values);
        }}
      >
        <Form.Item
          name="date"
          label="Date"
          rules={[{ required: true, message: 'Date is required' }]}
        >
          <DatePicker format="DD-MMM-YYYY" allowClear={false} />
        </Form.Item>

        <Form.Item name="category_id" label="Category (optional)">
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="All categories"
            loading={categoriesQuery.isFetching}
            options={categoryOptions}
          />
        </Form.Item>

        <Form.List
          name="lines"
          rules={[
            {
              validator: async (_, lines: LineValues[] | undefined) => {
                if (!lines || lines.length < 1) {
                  throw new Error('Add at least one line');
                }
              },
            },
          ]}
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              {fields.map((field) => (
                <div
                  key={field.key}
                  style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}
                >
                  <Form.Item
                    name={[field.name, 'item_id']}
                    label={field.name === 0 ? 'Item' : undefined}
                    rules={[{ required: true, message: 'Item is required' }]}
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    <ItemSearchSelect active={open} knownItems={knownItems} />
                  </Form.Item>
                  <Form.Item
                    name={[field.name, 'counted_quantity']}
                    label={field.name === 0 ? 'Counted quantity' : undefined}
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
                    style={{ width: 150 }}
                  >
                    <Input inputMode="decimal" />
                  </Form.Item>
                  <Button
                    type="text"
                    aria-label="Remove line"
                    icon={<MinusCircleOutlined />}
                    disabled={fields.length <= 1}
                    onClick={() => remove(field.name)}
                    style={{ marginTop: field.name === 0 ? 30 : 0 }}
                  />
                </div>
              ))}
              <Form.ErrorList errors={errors} />
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={() => add({})}
                block
              >
                Add line
              </Button>
            </>
          )}
        </Form.List>
      </Form>
    </Drawer>
  );
}
