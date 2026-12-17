import { useEffect, useState } from 'react';
import { Alert, Button, Drawer, Form, Input, Spin } from 'antd';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  useCreateUnit,
  useUnit,
  useUpdateUnit,
  type Unit,
  type UnitInput,
} from '../../api/units';

interface UnitFormValues {
  name: string;
  short_name: string;
}

type FormFieldName = keyof UnitFormValues;

const DIRECT_FIELD_NAMES = new Set<FormFieldName>(['name', 'short_name']);

interface UnitFormDrawerProps {
  open: boolean;
  unitId: number | null;
  onClose: () => void;
  onSaved: (unit: Unit) => void;
}

export function UnitFormDrawer({
  open,
  unitId,
  onClose,
  onSaved,
}: UnitFormDrawerProps) {
  const [form] = Form.useForm<UnitFormValues>();
  const isEdit = unitId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const unitQuery = useUnit(unitId, open);
  const createMutation = useCreateUnit();
  const updateMutation = useUpdateUnit();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && unitQuery.isPending;
  const isEditLoadError = isEdit && unitQuery.isError;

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
        name: '',
        short_name: '',
      });
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !unitQuery.data) {
      return;
    }

    const unit = unitQuery.data;
    form.resetFields();
    form.setFieldsValue({
      name: unit.name,
      short_name: unit.short_name,
    });
    setLoadedVersion(unit.version);
    setStaleVersionError(false);
    setFormError(null);
  }, [open, isEdit, unitQuery.data, unitQuery.dataUpdatedAt, form]);

  const handleReloadStaleRecord = () => {
    void unitQuery.refetch();
  };

  const handleFinish = async (values: UnitFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const payload: UnitInput = {
      name: values.name.trim(),
      short_name: values.short_name.trim(),
    };

    try {
      const saved =
        isEdit && unitId !== null
          ? await updateMutation.mutateAsync({
              id: unitId,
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
        if (DIRECT_FIELD_NAMES.has(key as FormFieldName)) {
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
      title={isEdit ? 'Edit unit' : 'New unit'}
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
            Save unit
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
          title="Unable to load unit"
          description={parseApiError(unitQuery.error).message}
          action={
            <Button
              size="small"
              loading={unitQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && unitQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={unitQuery.isFetching}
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

          <Form<UnitFormValues>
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
              name="short_name"
              label="Short name"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Short name is required',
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
