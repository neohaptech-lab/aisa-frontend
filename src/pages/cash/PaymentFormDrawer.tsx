import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  DatePicker,
  Drawer,
  Form,
  Input,
  Radio,
  Select,
  Space,
  Spin,
  Table,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import { useCashAccounts } from '../../api/cash';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import {
  usePartyOutstanding,
  type PartyOutstandingItem,
} from '../../api/parties';
import {
  useCreatePayment,
  type Payment,
  type PaymentAllocationInput,
} from '../../api/payments';
import type { AllocationMode } from '../../api/receipts';
import { PartySelect } from '../../components/PartySelect';
import { formatDate, formatMoney } from '../../utils/format';
import {
  MONEY_INPUT_PATTERN,
  isMoneyGreaterThan,
  parseMoneyCents,
} from '../../utils/moneyString';

interface FormValues {
  date: Dayjs;
  party_id: number;
  cash_account_id: number;
  amount: string;
  discount_received?: string;
  allocation_mode: AllocationMode;
  excess_to_advance_confirmed?: boolean;
  remarks?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (payment: Payment) => void;
}

export function PaymentFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmationPrompt, setConfirmationPrompt] = useState<string | null>(
    null,
  );
  const [manualAmounts, setManualAmounts] = useState<Record<number, string>>(
    {},
  );
  const [allocationErrors, setAllocationErrors] = useState<
    Record<number, string>
  >({});

  const partyId = Form.useWatch('party_id', form);
  const allocationMode = Form.useWatch('allocation_mode', form) ?? 'oldest_first';

  const cashAccountsQuery = useCashAccounts();
  const outstandingQuery = usePartyOutstanding(
    partyId ?? null,
    'purchase',
    open && typeof partyId === 'number',
  );
  const createMutation = useCreatePayment();

  const cashAccountOptions = useMemo(
    () =>
      (cashAccountsQuery.data ?? []).map((account) => ({
        value: account.id,
        label: account.name,
      })),
    [cashAccountsQuery.data],
  );

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        allocation_mode: 'oldest_first',
        discount_received: '0.00',
        excess_to_advance_confirmed: false,
      });
      setSubmitError(null);
      setConfirmationPrompt(null);
      setManualAmounts({});
      setAllocationErrors({});
    }
  }, [open, form]);

  useEffect(() => {
    setManualAmounts({});
    setAllocationErrors({});
  }, [partyId]);

  const handleManualAmountChange = (
    doc: PartyOutstandingItem,
    nextVal: string,
  ) => {
    setManualAmounts((prev) => ({ ...prev, [doc.document_id]: nextVal }));
    const trimmed = nextVal.trim();
    if (!trimmed) {
      setAllocationErrors((prev) => {
        const copy = { ...prev };
        delete copy[doc.document_id];
        return copy;
      });
      return;
    }
    if (!MONEY_INPUT_PATTERN.test(trimmed)) {
      setAllocationErrors((prev) => ({
        ...prev,
        [doc.document_id]: 'Enter a valid amount (up to 2 decimals)',
      }));
      return;
    }
    if (isMoneyGreaterThan(trimmed, doc.outstanding)) {
      setAllocationErrors((prev) => ({
        ...prev,
        [doc.document_id]: `Cannot exceed outstanding (${formatMoney(doc.outstanding)})`,
      }));
      return;
    }
    setAllocationErrors((prev) => {
      const copy = { ...prev };
      delete copy[doc.document_id];
      return copy;
    });
  };

  const outstandingColumns: ColumnsType<PartyOutstandingItem> = useMemo(() => {
    const cols: ColumnsType<PartyOutstandingItem> = [
      {
        title: 'Purchase',
        dataIndex: 'number',
        key: 'number',
        width: 120,
      },
      {
        title: 'Date',
        dataIndex: 'date',
        key: 'date',
        width: 115,
        render: (val: string) => formatDate(val),
      },
      {
        title: 'Age (days)',
        dataIndex: 'age_days',
        key: 'age_days',
        align: 'right',
        width: 90,
      },
      {
        title: 'Total (Rs)',
        dataIndex: 'total',
        key: 'total',
        align: 'right',
        width: 115,
        render: (val: string) => formatMoney(val),
      },
      {
        title: 'Outstanding (Rs)',
        dataIndex: 'outstanding',
        key: 'outstanding',
        align: 'right',
        width: 130,
        render: (val: string) => formatMoney(val),
      },
    ];

    if (allocationMode === 'manual') {
      cols.push({
        title: 'Allocate (Rs)',
        key: 'allocate',
        width: 165,
        render: (_, row) => {
          const err = allocationErrors[row.document_id];
          return (
            <div>
              <Input
                size="small"
                placeholder="0.00"
                value={manualAmounts[row.document_id] ?? ''}
                status={err ? 'error' : undefined}
                onChange={(e) => handleManualAmountChange(row, e.target.value)}
              />
              {err && (
                <Typography.Text type="danger" style={{ fontSize: 12 }}>
                  {err}
                </Typography.Text>
              )}
            </div>
          );
        },
      });
    }

    return cols;
  }, [allocationMode, manualAmounts, allocationErrors]);

  const submitPayment = async (forceConfirmExcess?: boolean) => {
    const values = await form.validateFields();
    setSubmitError(null);

    const allocations: PaymentAllocationInput[] = [];
    if (values.allocation_mode === 'manual') {
      const nextErrors: Record<number, string> = {};
      for (const doc of outstandingQuery.data ?? []) {
        const raw = (manualAmounts[doc.document_id] ?? '').trim();
        if (!raw) {
          continue;
        }
        if (!MONEY_INPUT_PATTERN.test(raw)) {
          nextErrors[doc.document_id] = 'Enter a valid amount (up to 2 decimals)';
          continue;
        }
        if (isMoneyGreaterThan(raw, doc.outstanding)) {
          nextErrors[doc.document_id] =
            `Cannot exceed outstanding (${formatMoney(doc.outstanding)})`;
          continue;
        }
        const cents = parseMoneyCents(raw);
        if (cents !== null && cents > 0n) {
          allocations.push({ purchase_id: doc.document_id, amount: raw });
        }
      }
      if (Object.keys(nextErrors).length > 0) {
        setAllocationErrors(nextErrors);
        return;
      }
    }

    const discountTrimmed = values.discount_received?.trim();
    const confirmed =
      forceConfirmExcess ?? Boolean(values.excess_to_advance_confirmed);

    try {
      const saved = await createMutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        party_id: values.party_id,
        cash_account_id: values.cash_account_id,
        amount: values.amount.trim(),
        discount_received: discountTrimmed || '0.00',
        allocation_mode: values.allocation_mode,
        allocations: values.allocation_mode === 'manual' ? allocations : [],
        excess_to_advance_confirmed: confirmed,
        remarks: values.remarks?.trim() || null,
      });
      onSaved(saved);
      onClose();
    } catch (err) {
      const apiErr = parseApiError(err);
      const rawFields = parseApiFieldErrors(err);
      const fieldEntries = Object.entries(rawFields).map(([name, errors]) => ({
        name,
        errors,
      }));
      if (fieldEntries.length > 0) {
        form.setFields(fieldEntries as Parameters<typeof form.setFields>[0]);
      }

      if (
        apiErr.code === 'EXCESS_NEEDS_CONFIRMATION' ||
        apiErr.code === 'CONFIRMATION_REQUIRED'
      ) {
        setConfirmationPrompt(apiErr.message);
        form.setFieldValue('excess_to_advance_confirmed', true);
        return;
      }

      setSubmitError(apiErr.message);
    }
  };

  return (
    <Drawer
      title="New payment"
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            loading={createMutation.isPending}
            onClick={() => {
              void submitPayment();
            }}
          >
            Save
          </Button>
        </div>
      }
    >
      {submitError && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={submitError}
        />
      )}

      {confirmationPrompt && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title="Confirmation required"
          description={confirmationPrompt}
          action={
            <Button
              size="small"
              type="primary"
              loading={createMutation.isPending}
              onClick={() => {
                void submitPayment(true);
              }}
            >
              Confirm and save
            </Button>
          }
        />
      )}

      <Form form={form} layout="vertical">
        <Space
          size={16}
          style={{ display: 'flex', width: '100%' }}
          align="start"
        >
          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: 'Date is required' }]}
            style={{ flex: 1 }}
          >
            <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="cash_account_id"
            label="Cash / bank account"
            rules={[
              { required: true, message: 'Cash or bank account is required' },
            ]}
            style={{ flex: 1 }}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select cash or bank account"
              loading={cashAccountsQuery.isPending}
              options={cashAccountOptions}
            />
          </Form.Item>
        </Space>

        <Form.Item
          name="party_id"
          label="Supplier"
          rules={[{ required: true, message: 'Supplier is required' }]}
        >
          <PartySelect supplierOnly placeholder="Search and select supplier" />
        </Form.Item>

        <Space
          size={16}
          style={{ display: 'flex', width: '100%' }}
          align="start"
        >
          <Form.Item
            name="amount"
            label="Amount (Rs)"
            rules={[
              { required: true, whitespace: true, message: 'Amount is required' },
              {
                pattern: MONEY_INPUT_PATTERN,
                message: 'Enter a valid amount (up to 2 decimals)',
              },
            ]}
            style={{ flex: 1 }}
          >
            <Input placeholder="0.00" />
          </Form.Item>

          <Form.Item
            name="discount_received"
            label="Discount received (Rs)"
            rules={[
              {
                pattern: MONEY_INPUT_PATTERN,
                message: 'Enter a valid discount (up to 2 decimals)',
              },
            ]}
            style={{ flex: 1 }}
          >
            <Input placeholder="0.00" />
          </Form.Item>
        </Space>

        <Form.Item name="allocation_mode" label="Allocation mode">
          <Radio.Group>
            <Radio value="oldest_first">Oldest first (auto)</Radio>
            <Radio value="manual">Manual</Radio>
          </Radio.Group>
        </Form.Item>

        {typeof partyId === 'number' && (
          <div style={{ marginBottom: 16 }}>
            <Typography.Text
              strong
              style={{ display: 'block', marginBottom: 8 }}
            >
              Open purchase bills
            </Typography.Text>
            {outstandingQuery.isPending ? (
              <Spin size="small" />
            ) : outstandingQuery.isError ? (
              <Alert
                type="error"
                showIcon
                title="Unable to load open purchases"
                description={parseApiError(outstandingQuery.error).message}
              />
            ) : (
              <Table<PartyOutstandingItem>
                rowKey="document_id"
                columns={outstandingColumns}
                dataSource={outstandingQuery.data ?? []}
                pagination={false}
                size="small"
                scroll={{ x: 'max-content' }}
                locale={{ emptyText: 'No open purchases for this supplier' }}
              />
            )}
          </div>
        )}

        <Form.Item name="excess_to_advance_confirmed" valuePropName="checked">
          <Checkbox>Keep any excess amount as supplier advance</Checkbox>
        </Form.Item>

        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} placeholder="Optional remarks" />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
