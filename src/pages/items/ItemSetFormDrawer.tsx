import { useEffect, useMemo, useState } from 'react';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Drawer,
  Form,
  Input,
  Spin,
  Typography,
  theme,
} from 'antd';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  useCreateItemSet,
  useItemSet,
  useUpdateItemSet,
  type ItemSet,
  type ItemSetInput,
} from '../../api/itemSets';
import type { Ref } from '../../api/types';
import { ItemSearchSelect } from './ItemSearchSelect';

const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;
const LINE_ERROR_KEY_REGEX = /^lines(?:\.|\[)(\d+)(?:\])?\.(item_id|quantity)$/;

interface ItemSetLineFormValue {
  item_id?: number;
  quantity: string;
}

interface ItemSetFormValues {
  code: string;
  name: string;
  lines: ItemSetLineFormValue[];
}

interface ItemSetFormDrawerProps {
  open: boolean;
  itemSetId: number | null;
  onClose: () => void;
  onSaved: (itemSet: ItemSet) => void;
}

export function ItemSetFormDrawer({
  open,
  itemSetId,
  onClose,
  onSaved,
}: ItemSetFormDrawerProps) {
  const { token } = theme.useToken();
  const [form] = Form.useForm<ItemSetFormValues>();
  const isEdit = itemSetId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const itemSetQuery = useItemSet(itemSetId, open);
  const createMutation = useCreateItemSet();
  const updateMutation = useUpdateItemSet();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && itemSetQuery.isPending;
  const isEditLoadError = isEdit && itemSetQuery.isError;

  const knownItems = useMemo<Record<number, Ref>>(() => {
    const map: Record<number, Ref> = {};
    for (const line of itemSetQuery.data?.lines ?? []) {
      if (line.item) {
        map[line.item.id] = line.item;
      }
    }
    return map;
  }, [itemSetQuery.data?.lines]);

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      return;
    }

    if (!isEdit) {
      form.resetFields();
      form.setFieldsValue({
        code: '',
        name: '',
        lines: [{ item_id: undefined, quantity: '1.00' }],
      });
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !itemSetQuery.data) {
      return;
    }

    const itemSet = itemSetQuery.data;
    const loadedLines: ItemSetLineFormValue[] =
      itemSet.lines && itemSet.lines.length > 0
        ? itemSet.lines.map((line) => ({
            item_id: line.item_id,
            quantity: line.quantity,
          }))
        : [{ item_id: undefined, quantity: '1.00' }];

    form.resetFields();
    form.setFieldsValue({
      code: itemSet.code,
      name: itemSet.name,
      lines: loadedLines,
    });
    setLoadedVersion(itemSet.version);
    setStaleVersionError(false);
    setFormError(null);
  }, [
    open,
    isEdit,
    itemSetQuery.data,
    itemSetQuery.dataUpdatedAt,
    form,
  ]);

  const handleReloadStaleRecord = () => {
    void itemSetQuery.refetch();
  };

  const handleFinish = async (values: ItemSetFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const payload: ItemSetInput = {
      code: values.code.trim(),
      name: values.name.trim(),
      lines: (values.lines ?? []).map((line) => ({
        item_id: line.item_id as number,
        quantity: line.quantity.trim(),
      })),
    };

    try {
      const saved =
        isEdit && itemSetId !== null
          ? await updateMutation.mutateAsync({
              id: itemSetId,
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
      const fieldUpdates: {
        name: string | (string | number)[];
        errors: string[];
      }[] = [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        if (key === 'code' || key === 'name') {
          fieldUpdates.push({ name: key, errors: messages });
        } else {
          const lineMatch = LINE_ERROR_KEY_REGEX.exec(key);
          if (lineMatch) {
            const lineIndex = parseInt(lineMatch[1], 10);
            const subField = lineMatch[2];
            fieldUpdates.push({
              name: ['lines', lineIndex, subField],
              errors: messages,
            });
          } else {
            unmappedMessages.push(...messages);
          }
        }
      }

      if (fieldUpdates.length > 0) {
        form.setFields(fieldUpdates as Parameters<typeof form.setFields>[0]);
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
      title={isEdit ? 'Edit item set' : 'New item set'}
      placement="right"
      width={720}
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
            Save item set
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
          title="Unable to load item set"
          description={parseApiError(itemSetQuery.error).message}
          action={
            <Button
              size="small"
              loading={itemSetQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && itemSetQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={itemSetQuery.isFetching}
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

          <Form<ItemSetFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '200px 1fr',
                gap: 16,
              }}
            >
              <Form.Item
                name="code"
                label="Code"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: 'Code is required',
                  },
                ]}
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
            </div>

            <div style={{ marginTop: 8 }}>
              <Typography.Text strong style={{ display: 'block', marginBottom: 12 }}>
                Lines
              </Typography.Text>

              <Form.List
                name="lines"
                rules={[
                  {
                    validator: async (_, lines: ItemSetLineFormValue[] | undefined) => {
                      if (!lines || lines.length < 1) {
                        return Promise.reject(
                          new Error('Add at least one line'),
                        );
                      }
                    },
                  },
                ]}
              >
                {(fields, { add, remove }, { errors }) => (
                  <div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 160px 32px',
                        gap: 12,
                        paddingBottom: 8,
                        marginBottom: 8,
                        borderBottom: `1px solid ${token.colorBorderSecondary}`,
                      }}
                    >
                      <Typography.Text type="secondary">Item</Typography.Text>
                      <Typography.Text type="secondary">
                        Quantity
                      </Typography.Text>
                      <span />
                    </div>

                    {fields.map(({ key, name, ...restField }) => (
                      <div
                        key={key}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 160px 32px',
                          gap: 12,
                          alignItems: 'start',
                          marginBottom: 12,
                        }}
                      >
                        <Form.Item
                          {...restField}
                          name={[name, 'item_id']}
                          style={{ marginBottom: 0 }}
                          rules={[
                            { required: true, message: 'Item is required' },
                          ]}
                        >
                          <ItemSearchSelect
                            active={open}
                            knownItems={knownItems}
                          />
                        </Form.Item>

                        <Form.Item
                          {...restField}
                          name={[name, 'quantity']}
                          initialValue="1.00"
                          style={{ marginBottom: 0 }}
                          rules={[
                            {
                              required: true,
                              whitespace: true,
                              message: 'Quantity is required',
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
                          <Input placeholder="1.00" />
                        </Form.Item>

                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          disabled={fields.length <= 1}
                          aria-label="Remove line"
                          onClick={() => remove(name)}
                        />
                      </div>
                    ))}

                    <div style={{ marginTop: 8 }}>
                      <Button
                        type="dashed"
                        icon={<PlusOutlined />}
                        onClick={() =>
                          add({ item_id: undefined, quantity: '1.00' })
                        }
                      >
                        Add line
                      </Button>
                    </div>

                    <Form.ErrorList errors={errors} />
                  </div>
                )}
              </Form.List>
            </div>
          </Form>
        </Spin>
      )}
    </Drawer>
  );
}
