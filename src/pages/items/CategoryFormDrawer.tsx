import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Drawer, Form, Input, Select, Spin } from 'antd';
import {
  useCategories,
  useCategory,
  useCreateCategory,
  useUpdateCategory,
  type Category,
  type CategoryInput,
} from '../../api/categories';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';

interface CategoryFormValues {
  name: string;
  prefix: string;
  parent_id?: number | null;
}

type FormFieldName = keyof CategoryFormValues;

const DIRECT_FIELD_NAMES = new Set<FormFieldName>([
  'name',
  'prefix',
  'parent_id',
]);

interface CategoryFormDrawerProps {
  open: boolean;
  categoryId: number | null;
  onClose: () => void;
  onSaved: (category: Category) => void;
}

export function CategoryFormDrawer({
  open,
  categoryId,
  onClose,
  onSaved,
}: CategoryFormDrawerProps) {
  const [form] = Form.useForm<CategoryFormValues>();
  const isEdit = categoryId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [parentSearchInput, setParentSearchInput] = useState('');
  const [debouncedParentSearch, setDebouncedParentSearch] = useState('');
  const [cachedParentLabels, setCachedParentLabels] = useState<
    Record<number, string>
  >({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedParentSearch(parentSearchInput);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [parentSearchInput]);

  const categoryQuery = useCategory(categoryId, open);
  const parentCategoriesQuery = useCategories(
    open ? { page: 1, page_size: 50, search: debouncedParentSearch } : {},
  );

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && categoryQuery.isPending;
  const isEditLoadError = isEdit && categoryQuery.isError;

  useEffect(() => {
    if (!parentCategoriesQuery.data?.items) {
      return;
    }
    setCachedParentLabels((prev) => {
      const next = { ...prev };
      for (const cat of parentCategoriesQuery.data.items) {
        next[cat.id] = `${cat.name} (${cat.prefix})`;
      }
      return next;
    });
  }, [parentCategoriesQuery.data]);

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      setParentSearchInput('');
      setDebouncedParentSearch('');
      return;
    }

    if (!isEdit) {
      form.resetFields();
      form.setFieldsValue({
        name: '',
        prefix: '',
        parent_id: undefined,
      });
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !categoryQuery.data) {
      return;
    }

    const category = categoryQuery.data;
    if (category.parent) {
      setCachedParentLabels((prev) => ({
        [category.parent!.id]: category.parent!.name,
        ...prev,
      }));
    }

    form.resetFields();
    form.setFieldsValue({
      name: category.name,
      prefix: category.prefix,
      parent_id: category.parent_id ?? category.parent?.id ?? undefined,
    });
    setLoadedVersion(category.version);
    setStaleVersionError(false);
    setFormError(null);
  }, [
    open,
    isEdit,
    categoryQuery.data,
    categoryQuery.dataUpdatedAt,
    form,
  ]);

  const watchedParentId = Form.useWatch('parent_id', form);

  const parentOptions = useMemo(() => {
    const items = (parentCategoriesQuery.data?.items ?? []).filter(
      (cat) => cat.id !== categoryId,
    );
    const options = items.map((cat) => ({
      value: cat.id,
      label: `${cat.name} (${cat.prefix})`,
    }));
    if (
      watchedParentId !== undefined &&
      watchedParentId !== null &&
      !options.some((opt) => opt.value === watchedParentId)
    ) {
      const fallbackLabel =
        cachedParentLabels[watchedParentId] ??
        categoryQuery.data?.parent?.name ??
        `#${watchedParentId}`;
      options.unshift({
        value: watchedParentId,
        label: fallbackLabel,
      });
    }
    return options;
  }, [
    parentCategoriesQuery.data?.items,
    categoryId,
    watchedParentId,
    cachedParentLabels,
    categoryQuery.data?.parent?.name,
  ]);

  const handleReloadStaleRecord = () => {
    void categoryQuery.refetch();
  };

  const handleFinish = async (values: CategoryFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const payload: CategoryInput = {
      name: values.name.trim(),
      prefix: values.prefix.trim(),
      parent_id: values.parent_id ?? null,
    };

    try {
      const saved =
        isEdit && categoryId !== null
          ? await updateMutation.mutateAsync({
              id: categoryId,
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
        if (key === 'parent') {
          fieldUpdates.push({ name: 'parent_id', errors: messages });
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
      title={isEdit ? 'Edit category' : 'New category'}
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
            Save category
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
          title="Unable to load category"
          description={parseApiError(categoryQuery.error).message}
          action={
            <Button
              size="small"
              loading={categoryQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && categoryQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={categoryQuery.isFetching}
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

          <Form<CategoryFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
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
              name="prefix"
              label="Prefix"
              extra="Used in item codes, e.g. SF012"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Prefix is required',
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="parent_id" label="Parent category">
              <Select
                allowClear
                showSearch
                filterOption={false}
                placeholder="Optional parent category"
                onSearch={setParentSearchInput}
                loading={parentCategoriesQuery.isFetching}
                options={parentOptions}
                notFoundContent={
                  parentCategoriesQuery.isFetching ? (
                    <Spin size="small" />
                  ) : (
                    'No categories found'
                  )
                }
              />
            </Form.Item>
          </Form>
        </Spin>
      )}
    </Drawer>
  );
}
