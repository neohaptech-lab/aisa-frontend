import { useEffect, useMemo, useState } from 'react';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Col,
  DatePicker,
  Drawer,
  Form,
  Input,
  Row,
  Select,
  Spin,
  Typography,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useCashAccounts } from '../../api/cash';
import {
  useCreatePurchaseReturn,
  type PurchaseReturn,
  type PurchaseReturnSettlementType,
} from '../../api/purchaseReturns';
import {
  usePurchase,
  usePurchaseReturnable,
  usePurchases,
} from '../../api/purchases';
import type { Ref } from '../../api/types';
import { PartySelect } from '../../components/PartySelect';
import { formatDate } from '../../utils/format';
import { ItemSearchSelect } from '../items/ItemSearchSelect';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;

const SETTLEMENT_TYPE_OPTIONS: {
  value: PurchaseReturnSettlementType;
  label: string;
}[] = [
  { value: 'reduce_payable', label: 'Reduce payable' },
  { value: 'cash_refund', label: 'Cash refund' },
];

interface ReturnLineFormValue {
  item_id?: number;
  purchase_line_id?: number | null;
  quantity?: string;
}

interface ReturnFormValues {
  date: Dayjs;
  supplier_id?: number;
  purchase_id?: number | null;
  ref_no?: string;
  settlement_type: PurchaseReturnSettlementType;
  cash_account_id?: number | null;
  remarks?: string;
  lines: ReturnLineFormValue[];
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (saved: PurchaseReturn) => void;
}

export function PurchaseReturnFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<ReturnFormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const [purchaseSearch, setPurchaseSearch] = useState('');
  const [debouncedPurchaseSearch, setDebouncedPurchaseSearch] = useState('');

  const selectedPurchaseId = Form.useWatch('purchase_id', form) ?? null;
  const settlementType = Form.useWatch('settlement_type', form);

  const createMutation = useCreatePurchaseReturn();
  const cashAccountsQuery = useCashAccounts();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedPurchaseSearch(purchaseSearch);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [purchaseSearch]);

  const purchasesQuery = usePurchases(
    open ? { page: 1, page_size: 50, search: debouncedPurchaseSearch } : {},
  );
  const purchaseDetailQuery = usePurchase(
    selectedPurchaseId,
    open && selectedPurchaseId !== null,
  );
  const returnableQuery = usePurchaseReturnable(
    selectedPurchaseId,
    open && selectedPurchaseId !== null,
  );

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        settlement_type: 'reduce_payable',
        lines: [{}],
      });
      setFormError(null);
      setPurchaseSearch('');
      setDebouncedPurchaseSearch('');
    }
  }, [open, form]);

  useEffect(() => {
    if (!open || !selectedPurchaseId || !purchaseDetailQuery.data) {
      return;
    }
    form.setFieldValue('supplier_id', purchaseDetailQuery.data.supplier_id);
  }, [open, selectedPurchaseId, purchaseDetailQuery.data, form]);

  useEffect(() => {
    if (!open || !selectedPurchaseId || !returnableQuery.data) {
      return;
    }
    const nextLines: ReturnLineFormValue[] = returnableQuery.data.lines.map(
      (line) => ({
        item_id: line.item_id,
        purchase_line_id: line.purchase_line_id,
        quantity: line.returnable_quantity,
      }),
    );
    form.setFieldValue('lines', nextLines.length > 0 ? nextLines : [{}]);
  }, [open, selectedPurchaseId, returnableQuery.data, form]);

  const knownItems = useMemo<Record<number, Ref>>(() => {
    const map: Record<number, Ref> = {};
    for (const line of purchaseDetailQuery.data?.lines ?? []) {
      map[line.item_id] = line.item;
    }
    return map;
  }, [purchaseDetailQuery.data]);

  const returnableByLineId = useMemo(() => {
    const map: Record<
      number,
      { purchased: string; returned: string; returnable: string }
    > = {};
    for (const line of returnableQuery.data?.lines ?? []) {
      map[line.purchase_line_id] = {
        purchased: line.purchased_quantity,
        returned: line.returned_quantity,
        returnable: line.returnable_quantity,
      };
    }
    return map;
  }, [returnableQuery.data]);

  const purchaseOptions = useMemo(
    () =>
      (purchasesQuery.data?.items ?? [])
        .filter((p) => p.status === 'posted')
        .map((p) => ({
          value: p.id,
          label: `${p.number} (${formatDate(p.date)}) - ${p.supplier.name}`,
        })),
    [purchasesQuery.data?.items],
  );

  const cashAccountOptions = useMemo(
    () =>
      (cashAccountsQuery.data ?? []).map((acc) => ({
        value: acc.id,
        label: acc.name,
      })),
    [cashAccountsQuery.data],
  );

  const handleFinish = async (values: ReturnFormValues) => {
    setFormError(null);
    const trimmedRef = (values.ref_no ?? '').trim();
    const trimmedRemarks = (values.remarks ?? '').trim();

    try {
      const saved = await createMutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        supplier_id: values.supplier_id as number,
        purchase_id: values.purchase_id ?? null,
        ref_no: trimmedRef.length > 0 ? trimmedRef : null,
        remarks: trimmedRemarks.length > 0 ? trimmedRemarks : null,
        settlement: {
          type: values.settlement_type,
          ...(values.settlement_type === 'cash_refund'
            ? { cash_account_id: values.cash_account_id ?? null }
            : {}),
        },
        lines: values.lines.map((line) => ({
          item_id: line.item_id as number,
          purchase_line_id: line.purchase_line_id ?? null,
          quantity: (line.quantity ?? '').trim(),
        })),
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'supplier_id',
          'purchase_id',
          'ref_no',
          'settlement',
          'remarks',
          'lines',
        ]),
      );
    }
  };

  return (
    <Drawer
      title="New purchase return"
      placement="right"
      width={720}
      open={open}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={createMutation.isPending}
            onClick={() => form.submit()}
          >
            Save return
          </Button>
        </div>
      }
    >
      {formError && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={formError}
        />
      )}

      <Form<ReturnFormValues>
        form={form}
        layout="vertical"
        onFinish={(values) => {
          void handleFinish(values);
        }}
      >
        <Row gutter={12}>
          <Col xs={24} sm={8}>
            <Form.Item
              name="date"
              label="Date"
              rules={[{ required: true, message: 'Date is required' }]}
            >
              <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={16}>
            <Form.Item
              name="purchase_id"
              label="Original purchase (optional)"
            >
              <Select
                allowClear
                showSearch
                filterOption={false}
                placeholder="Leave blank for standalone return"
                onSearch={setPurchaseSearch}
                loading={purchasesQuery.isFetching}
                options={purchaseOptions}
                notFoundContent={
                  purchasesQuery.isFetching ? (
                    <Spin size="small" />
                  ) : (
                    'No purchases found'
                  )
                }
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={14}>
            <Form.Item
              name="supplier_id"
              label="Supplier"
              rules={[{ required: true, message: 'Supplier is required' }]}
            >
              <PartySelect
                supplierOnly
                active={open}
                placeholder="Search and select supplier"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={10}>
            <Form.Item name="ref_no" label="Ref no.">
              <Input placeholder="Optional" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="settlement_type"
              label="Settlement"
              rules={[{ required: true, message: 'Settlement is required' }]}
            >
              <Select options={SETTLEMENT_TYPE_OPTIONS} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="cash_account_id"
              label="Cash account"
              rules={
                settlementType === 'cash_refund'
                  ? [{ required: true, message: 'Cash account is required' }]
                  : []
              }
            >
              <Select
                disabled={settlementType !== 'cash_refund'}
                placeholder={
                  settlementType === 'cash_refund' ? 'Select account' : '-'
                }
                options={cashAccountOptions}
                loading={cashAccountsQuery.isFetching}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} placeholder="Optional remarks" />
        </Form.Item>

        <Typography.Text strong style={{ display: 'block', marginBottom: 8 }}>
          Return lines
          {returnableQuery.isFetching && (
            <Spin size="small" style={{ marginLeft: 8 }} />
          )}
        </Typography.Text>

        <Form.List
          name="lines"
          rules={[
            {
              validator: async (_, lines) => {
                if (!lines || lines.length < 1) {
                  return Promise.reject(
                    new Error('Add at least one return line'),
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              {fields.map(({ key, name, ...restField }) => {
                const lineVal = form.getFieldValue([
                  'lines',
                  name,
                ]) as ReturnLineFormValue | undefined;
                const limits = lineVal?.purchase_line_id
                  ? returnableByLineId[lineVal.purchase_line_id]
                  : undefined;

                return (
                  <div key={key} style={{ marginBottom: 12 }}>
                    <Row gutter={8} align="top">
                      <Col xs={24} sm={15}>
                        <Form.Item
                          {...restField}
                          name={[name, 'item_id']}
                          label="Item"
                          rules={[
                            { required: true, message: 'Item is required' },
                          ]}
                        >
                          <ItemSearchSelect
                            active={open}
                            knownItems={knownItems}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={20} sm={7}>
                        <Form.Item
                          {...restField}
                          name={[name, 'quantity']}
                          label="Quantity"
                          rules={[
                            { required: true, message: 'Required' },
                            { pattern: QUANTITY_REGEX, message: 'Invalid qty' },
                          ]}
                        >
                          <Input placeholder="0.00" />
                        </Form.Item>
                      </Col>
                      <Col xs={4} sm={2} style={{ paddingTop: 30 }}>
                        {fields.length > 1 && (
                          <Button
                            type="text"
                            danger
                            icon={<MinusCircleOutlined />}
                            aria-label="Remove line"
                            onClick={() => remove(name)}
                          />
                        )}
                      </Col>
                    </Row>
                    {limits && (
                      <Typography.Text type="secondary">
                        {`Purchased: ${limits.purchased} | Returned: ${limits.returned} | Returnable: ${limits.returnable}`}
                      </Typography.Text>
                    )}
                  </div>
                );
              })}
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
