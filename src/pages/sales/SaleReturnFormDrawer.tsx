import { useEffect, useMemo, useState } from 'react';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Checkbox,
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
  useCreateSaleReturn,
  type SaleReturn,
  type SaleReturnSettlementType,
} from '../../api/saleReturns';
import { useSale, useSaleReturnable, useSales } from '../../api/sales';
import type { Ref } from '../../api/types';
import { PartySelect } from '../../components/PartySelect';
import { formatDate } from '../../utils/format';
import { ItemSearchSelect } from '../items/ItemSearchSelect';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;

const SETTLEMENT_TYPE_OPTIONS: {
  value: SaleReturnSettlementType;
  label: string;
}[] = [
  { value: 'reduce_receivable', label: 'Reduce receivable' },
  { value: 'cash_refund', label: 'Cash refund' },
  { value: 'to_advance', label: 'To advance' },
];

interface ReturnLineFormValue {
  item_id?: number;
  sale_line_id?: number | null;
  quantity?: string;
  is_damaged?: boolean;
}

interface ReturnFormValues {
  date: Dayjs;
  customer_id?: number;
  sale_id?: number | null;
  ref_no?: string;
  settlement_type: SaleReturnSettlementType;
  cash_account_id?: number | null;
  remarks?: string;
  lines: ReturnLineFormValue[];
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (saved: SaleReturn) => void;
}

export function SaleReturnFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<ReturnFormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const [saleSearch, setSaleSearch] = useState('');
  const [debouncedSaleSearch, setDebouncedSaleSearch] = useState('');

  const selectedSaleId = Form.useWatch('sale_id', form) ?? null;
  const settlementType = Form.useWatch('settlement_type', form);

  const createMutation = useCreateSaleReturn();
  const cashAccountsQuery = useCashAccounts();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSaleSearch(saleSearch);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [saleSearch]);

  const salesQuery = useSales(
    open ? { page: 1, page_size: 50, search: debouncedSaleSearch } : {},
  );
  const saleDetailQuery = useSale(
    selectedSaleId,
    open && selectedSaleId !== null,
  );
  const returnableQuery = useSaleReturnable(
    selectedSaleId,
    open && selectedSaleId !== null,
  );

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({
        date: dayjs(),
        settlement_type: 'reduce_receivable',
        lines: [{ is_damaged: false }],
      });
      setFormError(null);
      setSaleSearch('');
      setDebouncedSaleSearch('');
    }
  }, [open, form]);

  useEffect(() => {
    if (!open || !selectedSaleId || !saleDetailQuery.data) {
      return;
    }
    if (saleDetailQuery.data.customer_id !== null) {
      form.setFieldValue('customer_id', saleDetailQuery.data.customer_id);
    }
  }, [open, selectedSaleId, saleDetailQuery.data, form]);

  useEffect(() => {
    if (!open || !selectedSaleId || !returnableQuery.data) {
      return;
    }
    const nextLines: ReturnLineFormValue[] = returnableQuery.data.lines.map(
      (line) => ({
        item_id: line.item_id,
        sale_line_id: line.sale_line_id,
        quantity: line.returnable_quantity,
        is_damaged: false,
      }),
    );
    form.setFieldValue(
      'lines',
      nextLines.length > 0 ? nextLines : [{ is_damaged: false }],
    );
  }, [open, selectedSaleId, returnableQuery.data, form]);

  const knownItems = useMemo<Record<number, Ref>>(() => {
    const map: Record<number, Ref> = {};
    for (const line of saleDetailQuery.data?.lines ?? []) {
      map[line.item_id] = line.item;
    }
    return map;
  }, [saleDetailQuery.data]);

  const returnableByLineId = useMemo(() => {
    const map: Record<
      number,
      { sold: string; returned: string; returnable: string }
    > = {};
    for (const line of returnableQuery.data?.lines ?? []) {
      map[line.sale_line_id] = {
        sold: line.sold_quantity,
        returned: line.returned_quantity,
        returnable: line.returnable_quantity,
      };
    }
    return map;
  }, [returnableQuery.data]);

  const saleOptions = useMemo(
    () =>
      (salesQuery.data?.items ?? [])
        .filter((s) => s.status === 'posted')
        .map((s) => ({
          value: s.id,
          label: `${s.number} (${formatDate(s.date)}) - ${s.customer ? s.customer.name : 'Walk-in'}`,
        })),
    [salesQuery.data?.items],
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
        customer_id: values.customer_id as number,
        sale_id: values.sale_id ?? null,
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
          sale_line_id: line.sale_line_id ?? null,
          quantity: (line.quantity ?? '').trim(),
          is_damaged: Boolean(line.is_damaged),
        })),
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'customer_id',
          'sale_id',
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
      title="New sale return"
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
            <Form.Item name="sale_id" label="Original sale (optional)">
              <Select
                allowClear
                showSearch
                filterOption={false}
                placeholder="Leave blank for standalone return"
                onSearch={setSaleSearch}
                loading={salesQuery.isFetching}
                options={saleOptions}
                notFoundContent={
                  salesQuery.isFetching ? (
                    <Spin size="small" />
                  ) : (
                    'No sales found'
                  )
                }
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={14}>
            <Form.Item
              name="customer_id"
              label="Customer"
              rules={[{ required: true, message: 'Customer is required' }]}
            >
              <PartySelect
                customerOnly
                active={open}
                placeholder="Search and select customer"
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
                const limits = lineVal?.sale_line_id
                  ? returnableByLineId[lineVal.sale_line_id]
                  : undefined;

                return (
                  <div key={key} style={{ marginBottom: 12 }}>
                    <Row gutter={8} align="top">
                      <Col xs={24} sm={12}>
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
                      <Col xs={12} sm={6}>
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
                      <Col xs={8} sm={4} style={{ paddingTop: 30 }}>
                        <Form.Item
                          {...restField}
                          name={[name, 'is_damaged']}
                          valuePropName="checked"
                          style={{ marginBottom: 0 }}
                        >
                          <Checkbox>Damaged</Checkbox>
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
                        {`Sold: ${limits.sold} | Returned: ${limits.returned} | Returnable: ${limits.returnable}`}
                      </Typography.Text>
                    )}
                  </div>
                );
              })}
              <Form.ErrorList errors={errors} />
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={() => add({ is_damaged: false })}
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
