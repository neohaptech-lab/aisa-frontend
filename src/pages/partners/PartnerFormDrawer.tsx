import { useEffect, useState } from 'react';
import { Alert, Button, Drawer, Form, Input, Spin } from 'antd';
import { parseApiError } from '../../api/errors';
import {
  useCreatePartner,
  usePartner,
  useUpdatePartner,
  type Partner,
} from '../../api/partners';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

const CNIC_REGEX = /^\d{5}-\d{7}-\d$/;
const SHARE_REGEX = /^\d{1,3}(\.\d{1,2})?$/;

interface FormValues {
  name: string;
  cnic?: string;
  phone?: string;
  address?: string;
  share_percent: string;
}

interface Props {
  open: boolean;
  partnerId: number | null;
  onClose: () => void;
  onSaved: (partner: Partner) => void;
}

function toOptional(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export function PartnerFormDrawer({ open, partnerId, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [stale, setStale] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isEdit = partnerId !== null;
  const partnerQuery = usePartner(partnerId, open && isEdit);
  const createMutation = useCreatePartner();
  const updateMutation = useUpdatePartner();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isLoading = isEdit && partnerQuery.isPending;
  const isLoadError = isEdit && partnerQuery.isError;

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setLoadedVersion(null);
      setStale(false);
      setFormError(null);
      return;
    }
    if (!isEdit) {
      form.resetFields();
      setLoadedVersion(null);
      setStale(false);
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !partnerQuery.data) {
      return;
    }
    const partner = partnerQuery.data;
    form.resetFields();
    form.setFieldsValue({
      name: partner.name,
      cnic: partner.cnic ?? '',
      phone: partner.phone ?? '',
      address: partner.address ?? '',
      share_percent: partner.share_percent,
    });
    setLoadedVersion(partner.version);
    setStale(false);
    setFormError(null);
  }, [open, isEdit, partnerQuery.data, partnerQuery.dataUpdatedAt, form]);

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    setStale(false);
    const payload = {
      name: values.name.trim(),
      cnic: toOptional(values.cnic),
      phone: toOptional(values.phone),
      address: toOptional(values.address),
      share_percent: values.share_percent.trim(),
    };
    try {
      const saved =
        isEdit && partnerId !== null
          ? await updateMutation.mutateAsync({
              id: partnerId,
              data: { ...payload, version: loadedVersion ?? 0 },
            })
          : await createMutation.mutateAsync(payload);
      onSaved(saved);
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
        setStale(true);
        return;
      }
      setFormError(
        applyApiFieldErrors(form, error, [
          'name',
          'cnic',
          'phone',
          'address',
          'share_percent',
        ]),
      );
    }
  };

  return (
    <Drawer
      title={isEdit ? 'Edit partner' : 'New partner'}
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
            disabled={isLoading || isLoadError}
            onClick={() => form.submit()}
          >
            Save partner
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : isLoadError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load partner"
          description={parseApiError(partnerQuery.error).message}
          action={
            <Button
              size="small"
              loading={partnerQuery.isFetching}
              onClick={() => void partnerQuery.refetch()}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <>
          {stale && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={partnerQuery.isFetching}
                  onClick={() => void partnerQuery.refetch()}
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
              void handleFinish(values);
            }}
          >
            <Form.Item
              name="name"
              label="Name"
              rules={[
                { required: true, whitespace: true, message: 'Name is required' },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="cnic"
              label="CNIC"
              rules={[
                {
                  validator: async (_, value: string | undefined) => {
                    const trimmed = value?.trim() ?? '';
                    if (trimmed && !CNIC_REGEX.test(trimmed)) {
                      throw new Error('Use the format 35202-1234567-1');
                    }
                  },
                },
              ]}
            >
              <Input placeholder="35202-1234567-1" />
            </Form.Item>
            <Form.Item name="phone" label="Phone">
              <Input />
            </Form.Item>
            <Form.Item name="address" label="Address">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item
              name="share_percent"
              label="Share percent"
              extra="Total of active partners may not exceed 100.00"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Share percent is required',
                },
                {
                  validator: async (_, value: string | undefined) => {
                    const trimmed = value?.trim() ?? '';
                    if (trimmed && !SHARE_REGEX.test(trimmed)) {
                      throw new Error(
                        'Enter a percentage with up to 2 decimal places, e.g. 40.00',
                      );
                    }
                  },
                },
              ]}
            >
              <Input inputMode="decimal" />
            </Form.Item>
          </Form>
        </>
      )}
    </Drawer>
  );
}
