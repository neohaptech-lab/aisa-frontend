import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  Drawer,
  Form,
  Input,
  Select,
  Spin,
} from 'antd';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  useCheckDuplicateParty,
  useCreateParty,
  useParty,
  useUpdateParty,
  type DuplicateMatch,
  type Party,
  type PartyInput,
} from '../../api/parties';

const CNIC_REGEX = /^(\d{5}-\d{7}-\d|\d{13})$/;
const MONEY_REGEX = /^-?\d{1,12}(\.\d{1,2})?$/;

type PartyTypeOption = 'customer' | 'supplier' | 'loan_party';

interface PartyFormValues {
  code?: string;
  legacy_code?: string;
  name: string;
  party_types: PartyTypeOption[];
  phone?: string;
  cnic?: string;
  address?: string;
  credit_limit?: string;
  opening_balance: string;
  opening_side: 'debit' | 'credit';
}

type FormFieldName = keyof PartyFormValues;

const DIRECT_FIELD_NAMES = new Set<FormFieldName>([
  'code',
  'legacy_code',
  'name',
  'phone',
  'cnic',
  'address',
  'opening_balance',
  'opening_side',
]);

const PARTY_TYPE_FIELD_ALIASES = new Set([
  'is_customer',
  'is_supplier',
  'is_loan_party',
  'party_type',
  'party_types',
]);

const PARTY_TYPE_OPTIONS: { label: string; value: PartyTypeOption }[] = [
  { label: 'Customer', value: 'customer' },
  { label: 'Supplier', value: 'supplier' },
  { label: 'Loan party', value: 'loan_party' },
];

const OPENING_SIDE_OPTIONS: { label: string; value: 'debit' | 'credit' }[] = [
  {
    value: 'debit',
    label: 'Debit: the party owes us (receivable, loan given, advance paid)',
  },
  {
    value: 'credit',
    label: 'Credit: we owe the party (payable, loan taken, advance received)',
  },
];

interface PartyFormDrawerProps {
  open: boolean;
  partyId: number | null;
  onClose: () => void;
  onSaved: (party: Party) => void;
}

function toOptionalString(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export function PartyFormDrawer({
  open,
  partyId,
  onClose,
  onSaved,
}: PartyFormDrawerProps) {
  const [form] = Form.useForm<PartyFormValues>();
  const isEdit = partyId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [duplicateMatches, setDuplicateMatches] = useState<DuplicateMatch[]>(
    [],
  );
  const duplicateRequestSeqRef = useRef(0);

  const partyQuery = useParty(partyId, open);
  const createMutation = useCreateParty();
  const updateMutation = useUpdateParty();
  const duplicateCheckMutation = useCheckDuplicateParty();

  const watchedPartyTypes = Form.useWatch('party_types', form);
  const isCustomer = watchedPartyTypes?.includes('customer') ?? false;

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && partyQuery.isPending;
  const isEditLoadError = isEdit && partyQuery.isError;

  useEffect(() => {
    if (!open) {
      duplicateRequestSeqRef.current += 1;
      form.resetFields();
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      setDuplicateMatches([]);
      return;
    }

    if (!isEdit) {
      duplicateRequestSeqRef.current += 1;
      form.setFieldsValue({
        code: '',
        legacy_code: '',
        name: '',
        party_types: [],
        phone: '',
        cnic: '',
        address: '',
        credit_limit: '',
        opening_balance: '0.00',
        opening_side: 'debit',
      });
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      setDuplicateMatches([]);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !partyQuery.data) {
      return;
    }

    const party = partyQuery.data;
    const selectedTypes: PartyTypeOption[] = [];
    if (party.is_customer) {
      selectedTypes.push('customer');
    }
    if (party.is_supplier) {
      selectedTypes.push('supplier');
    }
    if (party.is_loan_party) {
      selectedTypes.push('loan_party');
    }

    form.resetFields();
    form.setFieldsValue({
      code: party.code ?? '',
      legacy_code: party.legacy_code ?? '',
      name: party.name,
      party_types: selectedTypes,
      phone: party.phone ?? '',
      cnic: party.cnic ?? '',
      address: party.address ?? '',
      credit_limit: party.credit_limit ?? '',
      opening_balance: party.opening_balance,
      opening_side: party.opening_side,
    });
    setLoadedVersion(party.version);
    setStaleVersionError(false);
    setFormError(null);
    setDuplicateMatches([]);
  }, [open, isEdit, partyQuery.data, partyQuery.dataUpdatedAt, form]);

  const runDuplicateCheck = async (
    phoneValue: string,
    cnicValue: string,
  ): Promise<void> => {
    const seq = ++duplicateRequestSeqRef.current;
    try {
      const response = await duplicateCheckMutation.mutateAsync({
        ...(phoneValue ? { phone: phoneValue } : {}),
        ...(cnicValue ? { cnic: cnicValue } : {}),
        ...(isEdit && partyId !== null ? { exclude_id: partyId } : {}),
      });
      if (seq === duplicateRequestSeqRef.current) {
        setDuplicateMatches(response.matches ?? []);
      }
    } catch {
      // Duplicate check is a non-blocking warning only.
    }
  };

  const handlePhoneBlur = () => {
    const phone = (form.getFieldValue('phone') ?? '').trim();
    if (!phone) {
      setDuplicateMatches((prev) =>
        prev.filter((match) => match.matched_on !== 'phone'),
      );
      return;
    }

    const rawCnic = (form.getFieldValue('cnic') ?? '').trim();
    const validCnic = CNIC_REGEX.test(rawCnic) ? rawCnic : '';
    void runDuplicateCheck(phone, validCnic);
  };

  const handleCnicBlur = () => {
    const cnic = (form.getFieldValue('cnic') ?? '').trim();
    if (!cnic || !CNIC_REGEX.test(cnic)) {
      setDuplicateMatches((prev) =>
        prev.filter((match) => match.matched_on !== 'cnic'),
      );
      return;
    }

    const phone = (form.getFieldValue('phone') ?? '').trim();
    void runDuplicateCheck(phone, cnic);
  };

  const handleReloadStaleRecord = () => {
    void partyQuery.refetch();
  };

  const handleFinish = async (values: PartyFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const selectedTypes = values.party_types ?? [];
    const customerSelected = selectedTypes.includes('customer');

    const payload: PartyInput = {
      code: toOptionalString(values.code),
      legacy_code: toOptionalString(values.legacy_code),
      name: values.name.trim(),
      is_customer: customerSelected,
      is_supplier: selectedTypes.includes('supplier'),
      is_loan_party: selectedTypes.includes('loan_party'),
      phone: toOptionalString(values.phone),
      cnic: toOptionalString(values.cnic),
      address: toOptionalString(values.address),
      credit_limit: customerSelected
        ? toOptionalString(values.credit_limit)
        : null,
      opening_balance: values.opening_balance.trim(),
      opening_side: values.opening_side,
    };

    try {
      const saved =
        isEdit && partyId !== null
          ? await updateMutation.mutateAsync({
              id: partyId,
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
      const partyTypeErrors: string[] = [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        if (PARTY_TYPE_FIELD_ALIASES.has(key)) {
          partyTypeErrors.push(...messages);
        } else if (key === 'credit_limit' && customerSelected) {
          fieldUpdates.push({ name: 'credit_limit', errors: messages });
        } else if (DIRECT_FIELD_NAMES.has(key as FormFieldName)) {
          fieldUpdates.push({
            name: key as FormFieldName,
            errors: messages,
          });
        } else {
          unmappedMessages.push(...messages);
        }
      }

      if (partyTypeErrors.length > 0) {
        fieldUpdates.push({ name: 'party_types', errors: partyTypeErrors });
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
      title={isEdit ? 'Edit party' : 'New party'}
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
            Save party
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
          title="Unable to load party"
          description={parseApiError(partyQuery.error).message}
          action={
            <Button
              size="small"
              loading={partyQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && partyQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={partyQuery.isFetching}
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

          <Form<PartyFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
            <Form.Item
              name="code"
              label="Code"
              extra={
                isEdit
                  ? 'Leave empty to keep the current code'
                  : 'Leave empty to generate automatically'
              }
            >
              <Input />
            </Form.Item>

            <Form.Item name="legacy_code" label="Legacy code">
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
              name="party_types"
              label="Party type"
              required
              rules={[
                {
                  validator: (_, value: PartyTypeOption[] | undefined) =>
                    value && value.length > 0
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error('Select at least one party type'),
                        ),
                },
              ]}
            >
              <Checkbox.Group options={PARTY_TYPE_OPTIONS} />
            </Form.Item>

            <Form.Item name="phone" label="Phone">
              <Input onBlur={handlePhoneBlur} />
            </Form.Item>

            <Form.Item
              name="cnic"
              label="CNIC"
              rules={[
                {
                  validator: (_, value: string | undefined) => {
                    const trimmed = value?.trim() ?? '';
                    if (!trimmed) {
                      return Promise.resolve();
                    }
                    if (!CNIC_REGEX.test(trimmed)) {
                      return Promise.reject(
                        new Error(
                          'Enter 13 digits with or without dashes (e.g. 35202-7654321-3)',
                        ),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                placeholder="35202-7654321-3"
                onBlur={handleCnicBlur}
              />
            </Form.Item>

            <Form.Item name="address" label="Address">
              <Input.TextArea rows={2} />
            </Form.Item>

            {isCustomer && (
              <Form.Item
                name="credit_limit"
                label="Credit limit"
                rules={[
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
            )}

            <Form.Item
              name="opening_balance"
              label="Opening balance"
              initialValue="0.00"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Opening balance is required',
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
              name="opening_side"
              label="Opening side"
              initialValue="debit"
            >
              <Select options={OPENING_SIDE_OPTIONS} />
            </Form.Item>
          </Form>

          {duplicateMatches.length > 0 && (
            <Alert
              type="warning"
              showIcon
              style={{ marginTop: 16 }}
              title="Possible duplicate party"
              description={
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  {duplicateMatches.map((match) => (
                    <li key={`${match.matched_on}-${match.id}`}>
                      Same {match.matched_on === 'cnic' ? 'CNIC' : 'phone'} as{' '}
                      {match.code} {match.name}
                    </li>
                  ))}
                </ul>
              }
            />
          )}
        </Spin>
      )}
    </Drawer>
  );
}
