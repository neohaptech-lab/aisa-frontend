import { useEffect, useState } from 'react';
import { Alert, Button, Drawer, Form, Input, Select, Spin } from 'antd';
import { parseApiError } from '../../api/errors';
import {
  CASH_KIND_LABELS,
  useCashAccount,
  useCreateCashAccount,
  useUpdateCashAccount,
  type CashAccount,
  type CashAccountInput,
  type CashAccountKind,
} from '../../api/cash';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

interface FormValues {
  name: string;
  kind: CashAccountKind;
  bank_name?: string;
  account_number?: string;
}

const KIND_OPTIONS = (Object.keys(CASH_KIND_LABELS) as CashAccountKind[]).map(
  (value) => ({ value, label: CASH_KIND_LABELS[value] }),
);

function toOptional(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

interface Props {
  open: boolean;
  accountId: number | null;
  onClose: () => void;
  onSaved: (account: CashAccount) => void;
}

export function CashAccountFormDrawer({
  open,
  accountId,
  onClose,
  onSaved,
}: Props) {
  const [form] = Form.useForm<FormValues>();
  const isEdit = accountId !== null;
  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [stale, setStale] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const accountQuery = useCashAccount(accountId, open);
  const createMutation = useCreateCashAccount();
  const updateMutation = useUpdateCashAccount();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isLoading = isEdit && accountQuery.isPending;
  const isLoadError = isEdit && accountQuery.isError;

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
      form.setFieldsValue({ kind: 'cash' });
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !accountQuery.data) {
      return;
    }
    const account = accountQuery.data;
    form.resetFields();
    form.setFieldsValue({
      name: account.name,
      kind: account.kind,
      bank_name: account.bank_name ?? '',
      account_number: account.account_number ?? '',
    });
    setLoadedVersion(account.version);
    setStale(false);
    setFormError(null);
  }, [open, isEdit, accountQuery.data, accountQuery.dataUpdatedAt, form]);

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    setStale(false);
    const payload: CashAccountInput = {
      name: values.name.trim(),
      kind: values.kind,
      bank_name: toOptional(values.bank_name),
      account_number: toOptional(values.account_number),
    };
    try {
      const saved =
        isEdit && accountId !== null
          ? await updateMutation.mutateAsync({
              id: accountId,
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
          'kind',
          'bank_name',
          'account_number',
        ]),
      );
    }
  };

  return (
    <Drawer
      title={isEdit ? 'Edit account' : 'New account'}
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
            Save account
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
          title="Unable to load account"
          description={parseApiError(accountQuery.error).message}
          action={
            <Button onClick={() => void accountQuery.refetch()}>Retry</Button>
          }
        />
      ) : (
        <>
          {stale && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button onClick={() => void accountQuery.refetch()}>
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
              name="kind"
              label="Type"
              rules={[{ required: true, message: 'Type is required' }]}
            >
              <Select options={KIND_OPTIONS} />
            </Form.Item>
            <Form.Item name="bank_name" label="Bank name">
              <Input />
            </Form.Item>
            <Form.Item name="account_number" label="Account number">
              <Input />
            </Form.Item>
          </Form>
        </>
      )}
    </Drawer>
  );
}
