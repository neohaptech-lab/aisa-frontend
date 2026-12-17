import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Drawer, Form, Input, Select, Spin } from 'antd';
import { useCategories } from '../../api/categories';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  useCreateItem,
  useItem,
  useUpdateItem,
  type Item,
  type ItemInput,
} from '../../api/items';
import { useUnits } from '../../api/units';

const MONEY_REGEX = /^-?\d{1,12}(\.\d{1,2})?$/;
const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;

interface ItemFormValues {
  code?: string;
  name: string;
  category_id: number;
  unit_id: number;
  brand?: string;
  model?: string;
  purchase_price: string;
  sale_price: string;
  min_stock: string;
}

type FormFieldName = keyof ItemFormValues;

const DIRECT_FIELD_NAMES = new Set<FormFieldName>([
  'code',
  'name',
  'category_id',
  'unit_id',
  'brand',
  'model',
  'purchase_price',
  'sale_price',
  'min_stock',
]);

interface ItemFormDrawerProps {
  open: boolean;
  itemId: number | null;
  onClose: () => void;
  onSaved: (item: Item) => void;
}

function toOptionalString(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export function ItemFormDrawer({
  open,
  itemId,
  onClose,
  onSaved,
}: ItemFormDrawerProps) {
  const [form] = Form.useForm<ItemFormValues>();
  const isEdit = itemId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [categorySearchInput, setCategorySearchInput] = useState('');
  const [debouncedCategorySearch, setDebouncedCategorySearch] = useState('');
  const [unitSearchInput, setUnitSearchInput] = useState('');
  const [debouncedUnitSearch, setDebouncedUnitSearch] = useState('');

  const [cachedCategoryLabels, setCachedCategoryLabels] = useState<
    Record<number, string>
  >({});
  const [cachedUnitLabels, setCachedUnitLabels] = useState<
    Record<number, string>
  >({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedCategorySearch(categorySearchInput);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [categorySearchInput]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedUnitSearch(unitSearchInput);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [unitSearchInput]);

  const itemQuery = useItem(itemId, open);
  const categoriesQuery = useCategories(
    open ? { page: 1, page_size: 50, search: debouncedCategorySearch } : {},
  );
  const unitsQuery = useUnits(
    open ? { page: 1, page_size: 50, search: debouncedUnitSearch } : {},
  );

  const createMutation = useCreateItem();
  const updateMutation = useUpdateItem();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && itemQuery.isPending;
  const isEditLoadError = isEdit && itemQuery.isError;

  useEffect(() => {
    if (!categoriesQuery.data?.items) {
      return;
    }
    setCachedCategoryLabels((prev) => {
      const next = { ...prev };
      for (const cat of categoriesQuery.data.items) {
        next[cat.id] = `${cat.name} (${cat.prefix})`;
      }
      return next;
    });
  }, [categoriesQuery.data]);

  useEffect(() => {
    if (!unitsQuery.data?.items) {
      return;
    }
    setCachedUnitLabels((prev) => {
      const next = { ...prev };
      for (const unit of unitsQuery.data.items) {
        next[unit.id] = `${unit.name} (${unit.short_name})`;
      }
      return next;
    });
  }, [unitsQuery.data]);

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      setCategorySearchInput('');
      setDebouncedCategorySearch('');
      setUnitSearchInput('');
      setDebouncedUnitSearch('');
      return;
    }

    if (!isEdit) {
      form.resetFields();
      form.setFieldsValue({
        code: '',
        name: '',
        category_id: undefined,
        unit_id: undefined,
        brand: '',
        model: '',
        purchase_price: '0.00',
        sale_price: '0.00',
        min_stock: '0.00',
      });
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !itemQuery.data) {
      return;
    }

    const item = itemQuery.data;
    if (item.category) {
      setCachedCategoryLabels((prev) => ({
        [item.category.id]: item.category.name,
        ...prev,
      }));
    }
    if (item.unit) {
      setCachedUnitLabels((prev) => ({
        [item.unit.id]: item.unit.short_name,
        ...prev,
      }));
    }

    form.resetFields();
    form.setFieldsValue({
      code: item.code ?? '',
      name: item.name,
      category_id: item.category_id,
      unit_id: item.unit_id,
      brand: item.brand ?? '',
      model: item.model ?? '',
      purchase_price: item.purchase_price ?? '0.00',
      sale_price: item.sale_price ?? '0.00',
      min_stock: item.min_stock ?? '0.00',
    });
    setLoadedVersion(item.version);
    setStaleVersionError(false);
    setFormError(null);
  }, [open, isEdit, itemQuery.data, itemQuery.dataUpdatedAt, form]);

  const watchedCategoryId = Form.useWatch('category_id', form);
  const watchedUnitId = Form.useWatch('unit_id', form);

  const categoryOptions = useMemo(() => {
    const items = categoriesQuery.data?.items ?? [];
    const options = items.map((cat) => ({
      value: cat.id,
      label: `${cat.name} (${cat.prefix})`,
    }));
    if (
      watchedCategoryId !== undefined &&
      !options.some((opt) => opt.value === watchedCategoryId)
    ) {
      const fallbackLabel =
        cachedCategoryLabels[watchedCategoryId] ??
        itemQuery.data?.category?.name;
      if (fallbackLabel) {
        options.unshift({
          value: watchedCategoryId,
          label: fallbackLabel,
        });
      }
    }
    return options;
  }, [
    categoriesQuery.data?.items,
    watchedCategoryId,
    cachedCategoryLabels,
    itemQuery.data?.category?.name,
  ]);

  const unitOptions = useMemo(() => {
    const items = unitsQuery.data?.items ?? [];
    const options = items.map((unit) => ({
      value: unit.id,
      label: `${unit.name} (${unit.short_name})`,
    }));
    if (
      watchedUnitId !== undefined &&
      !options.some((opt) => opt.value === watchedUnitId)
    ) {
      const fallbackLabel =
        cachedUnitLabels[watchedUnitId] ?? itemQuery.data?.unit?.short_name;
      if (fallbackLabel) {
        options.unshift({
          value: watchedUnitId,
          label: fallbackLabel,
        });
      }
    }
    return options;
  }, [
    unitsQuery.data?.items,
    watchedUnitId,
    cachedUnitLabels,
    itemQuery.data?.unit?.short_name,
  ]);

  const handleReloadStaleRecord = () => {
    void itemQuery.refetch();
  };

  const handleFinish = async (values: ItemFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const payload: ItemInput = {
      code: toOptionalString(values.code),
      name: values.name.trim(),
      category_id: values.category_id,
      unit_id: values.unit_id,
      brand: toOptionalString(values.brand),
      model: toOptionalString(values.model),
      purchase_price: values.purchase_price.trim(),
      sale_price: values.sale_price.trim(),
      min_stock: values.min_stock.trim(),
    };

    try {
      const saved =
        isEdit && itemId !== null
          ? await updateMutation.mutateAsync({
              id: itemId,
              data: {
                ...payload,
                version: loadedVersion ?? 0,
              },
            })
          : await createMutation.mutateAsync(payload);

      onSaved(saved);
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
        setStaleVersionError(true);
        return;
      }

      const rawFields = parseApiFieldErrors(error);
      const fieldUpdates: { name: FormFieldName; errors: string[] }[] = [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        if (key === 'category') {
          fieldUpdates.push({ name: 'category_id', errors: messages });
        } else if (key === 'unit') {
          fieldUpdates.push({ name: 'unit_id', errors: messages });
        } else if (DIRECT_FIELD_NAMES.has(key as FormFieldName)) {
          fieldUpdates.push({
            name: key as FormFieldName,
            errors: messages,
          });
        } else {
          unmappedMessages.push(...messages);
        }
      }

      if (fieldUpdates.length > 0) {
        form.setFields(fieldUpdates);
      }

      if (fieldUpdates.length === 0 || unmappedMessages.length > 0) {
        const messageText =
          unmappedMessages.length > 0
            ? `${parsed.message} (${unmappedMessages.join('; ')})`
            : parsed.message;
        setFormError(messageText);
      }
    }
  };

  return (
    <Drawer
      title={isEdit ? 'Edit item' : 'New item'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={isSubmitting}
            disabled={isInitialEditLoading || isEditLoadError}
            onClick={() => form.submit()}
          >
            Save item
          </Button>
        </div>
      }
    >
      {isInitialEditLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            paddingTop: 32,
            paddingBottom: 32,
          }}
        >
          <Spin />
        </div>
      ) : isEditLoadError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load item"
          description={parseApiError(itemQuery.error).message}
          action={
            <Button
              size="small"
              loading={itemQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && itemQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={itemQuery.isFetching}
                  onClick={handleReloadStaleRecord}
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

          <Form<ItemFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
            <Form.Item
              name="code"
              label="Code"
              extra="Leave empty to generate from the category prefix"
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="name"
              label="Name"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Name is required',
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="category_id"
              label="Category"
              rules={[{ required: true, message: 'Category is required' }]}
            >
              <Select
                showSearch
                filterOption={false}
                placeholder="Search and select category"
                onSearch={setCategorySearchInput}
                loading={categoriesQuery.isFetching}
                options={categoryOptions}
                notFoundContent={
                  categoriesQuery.isFetching ? (
                    <Spin size="small" />
                  ) : (
                    'No categories found'
                  )
                }
              />
            </Form.Item>

            <Form.Item
              name="unit_id"
              label="Unit"
              rules={[{ required: true, message: 'Unit is required' }]}
            >
              <Select
                showSearch
                filterOption={false}
                placeholder="Search and select unit"
                onSearch={setUnitSearchInput}
                loading={unitsQuery.isFetching}
                options={unitOptions}
                notFoundContent={
                  unitsQuery.isFetching ? (
                    <Spin size="small" />
                  ) : (
                    'No units found'
                  )
                }
              />
            </Form.Item>

            <Form.Item name="brand" label="Brand">
              <Input />
            </Form.Item>

            <Form.Item name="model" label="Model">
              <Input />
            </Form.Item>

            <Form.Item
              name="purchase_price"
              label="Purchase price (Rs)"
              initialValue="0.00"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Purchase price is required',
                },
                {
                  validator: (_, value: string | undefined) => {
                    const trimmed = value?.trim() ?? '';
                    if (!trimmed) {
                      return Promise.resolve();
                    }
                    if (!MONEY_REGEX.test(trimmed)) {
                      return Promise.reject(
                        new Error(
                          'Enter a valid amount with up to 2 decimal places',
                        ),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="sale_price"
              label="Sale price (Rs)"
              initialValue="0.00"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Sale price is required',
                },
                {
                  validator: (_, value: string | undefined) => {
                    const trimmed = value?.trim() ?? '';
                    if (!trimmed) {
                      return Promise.resolve();
                    }
                    if (!MONEY_REGEX.test(trimmed)) {
                      return Promise.reject(
                        new Error(
                          'Enter a valid amount with up to 2 decimal places',
                        ),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="min_stock"
              label="Minimum stock"
              initialValue="0.00"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Minimum stock is required',
                },
                {
                  validator: (_, value: string | undefined) => {
                    const trimmed = value?.trim() ?? '';
                    if (!trimmed) {
                      return Promise.resolve();
                    }
                    if (!QUANTITY_REGEX.test(trimmed)) {
                      return Promise.reject(
                        new Error(
                          'Enter a valid quantity with up to 2 decimal places',
                        ),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Form>
        </Spin>
      )}
    </Drawer>
  );
}
