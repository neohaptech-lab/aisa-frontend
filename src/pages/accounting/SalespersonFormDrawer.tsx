import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Drawer,
  Form,
  Input,
  Select,
  Spin,
} from 'antd';
import {
  COMMISSION_BASIS_LABELS,
  useCreateSalesperson,
  useSalesperson,
  useUpdateSalesperson,
  type CommissionBasis,
  type Salesperson,
  type SalespersonInput,
} from '../../api/commissions';
import { parseApiError } from '../../api/errors';
import { useParties, useParty } from '../../api/parties';
import { useDebouncedValue } from '../partners/useDebouncedValue';
import {
  applyFormApiErrors,
  toOptionalText,
  validateMoneyString,
} from './formErrors';

interface SalespersonFormValues {
  name: string;
  phone?: string;
  party_id?: number;
  commission_basis: CommissionBasis;
  commission_value: string;
}

interface SalespersonFormDrawerProps {
  open: boolean;
  salespersonId: number | null;
  onClose: () => void;
  onSaved: (salesperson: Salesperson) => void;
}

const BASIS_OPTIONS: { label: string; value: CommissionBasis }[] = (
  Object.keys(COMMISSION_BASIS_LABELS) as CommissionBasis[]
).map((value) => ({
  value,
  label: COMMISSION_BASIS_LABELS[value],
}));

const FORM_FIELDS = [
  'name',
  'phone',
  'party_id',
  'commission_basis',
  'commission_value',
] as const;

export function SalespersonFormDrawer({
  open,
  salespersonId,
  onClose,
  onSaved,
}: SalespersonFormDrawerProps) {
  const [form] = Form.useForm<SalespersonFormValues>();
  const isEdit = salespersonId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [partySearchInput, setPartySearchInput] = useState('');
  const debouncedPartySearch = useDebouncedValue(partySearchInput, 400);

  const salespersonQuery = useSalesperson(salespersonId, open);
  const partiesQuery = useParties(
    open
      ? {
          page: 1,
          page_size: 50,
          search: debouncedPartySearch,
          is_active: true,
        }
      : {},
  );
  const linkedPartyId = salespersonQuery.data?.party_id ?? null;
  const linkedPartyQuery = useParty(linkedPartyId, open && linkedPartyId !== null);

  const createMutation = useCreateSalesperson();
  const updateMutation = useUpdateSalesperson();

  const watchedBasis =
    Form.useWatch('commission_basis', form) ?? 'percent_of_net_sale';

  const partyOptions = useMemo(() => {
    const list = partiesQuery.data?.items ?? [];
    const options = list.map((party) => ({
      value: party.id,
      label: `${party.code} - ${party.name}`,
    }));
    const currentParty = linkedPartyQuery.data;
    if (
      currentParty &&
      !options.some((option) => option.value === currentParty.id)
    ) {
      options.unshift({
        value: currentParty.id,
        label: `${currentParty.code} - ${currentParty.name}`,
      });
    }
    return options;
  }, [partiesQuery.data?.items, linkedPartyQuery.data]);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && salespersonQuery.isPending;
  const isEditLoadError = isEdit && salespersonQuery.isError;

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      setPartySearchInput('');
      return;
    }

    if (!isEdit) {
      form.resetFields();
      form.setFieldsValue({
        name: '',
        phone: '',
        party_id: undefined,
        commission_basis: 'percent_of_net_sale',
        commission_value: '',
      });
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      setPartySearchInput('');
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !salespersonQuery.data) {
      return;
    }

    const sp = salespersonQuery.data;
    form.resetFields();
    form.setFieldsValue({
      name: sp.name,
      phone: sp.phone ?? '',
      party_id: sp.party_id ?? undefined,
      commission_basis: sp.commission_basis,
      commission_value: sp.commission_value,
    });
    setLoadedVersion(sp.version);
    setStaleVersionError(false);
    setFormError(null);
  }, [
    open,
    isEdit,
    salespersonQuery.data,
    salespersonQuery.dataUpdatedAt,
    form,
  ]);

  const handleReloadStaleRecord = () => {
    void salespersonQuery.refetch();
  };

  const handleFinish = async (values: SalespersonFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const payload: SalespersonInput = {
      name: values.name.trim(),
      phone: toOptionalText(values.phone),
      party_id: values.party_id ?? null,
      commission_basis: values.commission_basis,
      commission_value: values.commission_value.trim(),
    };

    try {
      const saved =
        isEdit && salespersonId !== null
          ? await updateMutation.mutateAsync({
              id: salespersonId,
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

      setFormError(applyFormApiErrors(form, error, FORM_FIELDS));
    }
  };

  return (
    <Drawer
      title={isEdit ? 'Edit commission rule' : 'New commission rule'}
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
            Save rule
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
          title="Unable to load salesperson"
          description={parseApiError(salespersonQuery.error).message}
          action={
            <Button
              size="small"
              loading={salespersonQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && salespersonQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={salespersonQuery.isFetching}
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

          <Form<SalespersonFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
            <Form.Item
              name="name"
              label="Salesperson or agent"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Salesperson name is required',
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="phone" label="Phone">
              <Input />
            </Form.Item>

            <Form.Item name="party_id" label="Linked party">
              <Select
                allowClear
                showSearch
                filterOption={false}
                placeholder="Search and select party (optional)"
                onSearch={setPartySearchInput}
                onClear={() => setPartySearchInput('')}
                loading={partiesQuery.isFetching}
                options={partyOptions}
                notFoundContent={
                  partiesQuery.isFetching ? (
                    <Spin size="small" />
                  ) : (
                    'No parties found'
                  )
                }
              />
            </Form.Item>

            <Form.Item
              name="commission_basis"
              label="Commission basis"
              rules={[
                { required: true, message: 'Commission basis is required' },
              ]}
            >
              <Select options={BASIS_OPTIONS} />
            </Form.Item>

            <Form.Item
              name="commission_value"
              label={
                watchedBasis === 'fixed_per_item'
                  ? 'Amount per item (Rs)'
                  : 'Commission percentage (%)'
              }
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Commission value is required',
                },
                {
                  validator: (_, value: string | undefined) =>
                    validateMoneyString(value, {
                      allowZero: true,
                      allowNegative: false,
                    }),
                },
              ]}
            >
              <Input inputMode="decimal" />
            </Form.Item>
          </Form>
        </Spin>
      )}
    </Drawer>
  );
}
