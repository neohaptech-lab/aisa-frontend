import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftOutlined,
  MinusCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useCashAccounts } from '../../api/cash';
import { useAllSalespersons } from '../../api/commissions';
import {
  useCalculateSale,
  useCreateSale,
  type SaleCalculateResponse,
  type SaleDiscountType,
  type SaleInput,
  type SaleSettlementType,
} from '../../api/sales';
import { PartySelect } from '../../components/PartySelect';
import { formatMoney } from '../../utils/format';
import { ItemSearchSelect } from '../items/ItemSearchSelect';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;
const MONEY_REGEX = /^-?\d{1,12}(\.\d{1,2})?$/;

const DISCOUNT_TYPE_OPTIONS: { value: SaleDiscountType; label: string }[] = [
  { value: 'percent', label: 'Percent (%)' },
  { value: 'amount', label: 'Amount (Rs)' },
];

const SETTLEMENT_TYPE_OPTIONS: {
  value: SaleSettlementType;
  label: string;
}[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'credit', label: 'Credit (Receivable)' },
  { value: 'advance', label: 'Advance' },
  { value: 'party_payable', label: 'Party payable' },
];

interface LineFormValue {
  item_id?: number;
  quantity?: string;
  unit_price?: string;
  discount_type?: SaleDiscountType | null;
  discount_value?: string;
}

interface SettlementFormValue {
  type?: SaleSettlementType;
  amount?: string;
  cash_account_id?: number | null;
}

interface SaleFormValues {
  date: Dayjs;
  customer_id?: number | null;
  salesperson_id?: number | null;
  ref_no?: string;
  remarks?: string;
  bill_discount_type?: SaleDiscountType | null;
  bill_discount_value?: string;
  lines: LineFormValue[];
  settlements: SettlementFormValue[];
}

function toNullIfEmpty(value: string | undefined): string | null {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}

function buildSalePayload(
  values: SaleFormValues,
  confirmWarnings = false,
): SaleInput | null {
  if (!values.date || !values.lines?.length) {
    return null;
  }

  const validLines = values.lines.filter(
    (line) =>
      line.item_id !== undefined &&
      QUANTITY_REGEX.test((line.quantity ?? '').trim()) &&
      MONEY_REGEX.test((line.unit_price ?? '').trim()),
  );

  if (validLines.length === 0 || validLines.length !== values.lines.length) {
    return null;
  }

  const settlements = (values.settlements ?? [])
    .filter(
      (s) =>
        s.type !== undefined &&
        MONEY_REGEX.test((s.amount ?? '').trim()) &&
        (s.type !== 'cash' || s.cash_account_id !== undefined),
    )
    .map((s) => ({
      type: s.type as SaleSettlementType,
      amount: (s.amount ?? '').trim(),
      ...(s.type === 'cash'
        ? { cash_account_id: s.cash_account_id ?? null }
        : {}),
    }));

  const billDiscVal = (values.bill_discount_value ?? '').trim();

  return {
    date: values.date.format('YYYY-MM-DD'),
    customer_id: values.customer_id ?? null,
    salesperson_id: values.salesperson_id ?? null,
    ref_no: toNullIfEmpty(values.ref_no),
    remarks: toNullIfEmpty(values.remarks),
    bill_discount_type: values.bill_discount_type ?? null,
    bill_discount_value: MONEY_REGEX.test(billDiscVal) ? billDiscVal : '0.00',
    lines: validLines.map((line) => {
      const discVal = (line.discount_value ?? '').trim();
      return {
        item_id: line.item_id as number,
        quantity: (line.quantity ?? '').trim(),
        unit_price: (line.unit_price ?? '').trim(),
        discount_type: line.discount_type ?? null,
        discount_value: MONEY_REGEX.test(discVal) ? discVal : '0.00',
      };
    }),
    settlements,
    confirm_warnings: confirmWarnings,
  };
}

export function SaleNewPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const [form] = Form.useForm<SaleFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();
  const [modalApi, modalContextHolder] = Modal.useModal();

  const [formError, setFormError] = useState<string | null>(null);
  const [calcResult, setCalcResult] = useState<SaleCalculateResponse | null>(
    null,
  );
  const [calcError, setCalcError] = useState<string | null>(null);

  const calcTimerRef = useRef<number | null>(null);
  const lastWarnSigRef = useRef<string>('');

  const cashAccountsQuery = useCashAccounts();
  const salespersonsQuery = useAllSalespersons();
  const calculateMutation = useCalculateSale();
  const createMutation = useCreateSale();

  const cashAccountOptions = useMemo(
    () =>
      (cashAccountsQuery.data ?? []).map((acc) => ({
        value: acc.id,
        label: acc.name,
      })),
    [cashAccountsQuery.data],
  );

  const salespersonOptions = useMemo(
    () =>
      (salespersonsQuery.data ?? [])
        .filter((sp) => sp.is_active)
        .map((sp) => ({
          value: sp.id,
          label: sp.name,
        })),
    [salespersonsQuery.data],
  );

  const triggerCalculate = useCallback(
    (values: SaleFormValues) => {
      if (calcTimerRef.current !== null) {
        window.clearTimeout(calcTimerRef.current);
      }
      const payload = buildSalePayload(values, false);
      if (!payload) {
        return;
      }

      calcTimerRef.current = window.setTimeout(async () => {
        setCalcError(null);
        try {
          const result = await calculateMutation.mutateAsync(payload);
          setCalcResult(result);
          if (result.warnings && result.warnings.length > 0) {
            const sig = result.warnings.map((w) => w.message).join('|');
            if (sig !== lastWarnSigRef.current) {
              lastWarnSigRef.current = sig;
              notificationApi.warning({
                title: 'Sale calculation warnings',
                description: result.warnings.map((w) => w.message).join(' '),
              });
            }
          }
        } catch (err) {
          const parsed = applyApiFieldErrors(form, err, []);
          setCalcError(parsed);
        }
      }, 400);
    },
    [calculateMutation, form, notificationApi],
  );

  useEffect(() => {
    return () => {
      if (calcTimerRef.current !== null) {
        window.clearTimeout(calcTimerRef.current);
      }
    };
  }, []);

  const submitSale = async (
    values: SaleFormValues,
    confirmWarnings: boolean,
  ) => {
    setFormError(null);
    const billDiscVal = (values.bill_discount_value ?? '').trim();

    const payload: SaleInput = {
      date: values.date.format('YYYY-MM-DD'),
      customer_id: values.customer_id ?? null,
      salesperson_id: values.salesperson_id ?? null,
      ref_no: toNullIfEmpty(values.ref_no),
      remarks: toNullIfEmpty(values.remarks),
      bill_discount_type: values.bill_discount_type ?? null,
      bill_discount_value: MONEY_REGEX.test(billDiscVal) ? billDiscVal : '0.00',
      lines: values.lines.map((line) => {
        const discVal = (line.discount_value ?? '').trim();
        return {
          item_id: line.item_id as number,
          quantity: (line.quantity ?? '').trim(),
          unit_price: (line.unit_price ?? '').trim(),
          discount_type: line.discount_type ?? null,
          discount_value: MONEY_REGEX.test(discVal) ? discVal : '0.00',
        };
      }),
      settlements: values.settlements.map((s) => ({
        type: s.type as SaleSettlementType,
        amount: (s.amount ?? '').trim(),
        ...(s.type === 'cash'
          ? { cash_account_id: s.cash_account_id ?? null }
          : {}),
      })),
      confirm_warnings: confirmWarnings,
    };

    try {
      await createMutation.mutateAsync(payload);
      messageApi.success('Sale saved');
      navigate('/sales');
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'customer_id',
          'salesperson_id',
          'ref_no',
          'remarks',
          'bill_discount_type',
          'bill_discount_value',
          'lines',
          'settlements',
        ]),
      );
    }
  };

  const handleFinish = async (values: SaleFormValues) => {
    if (calcResult?.warnings && calcResult.warnings.length > 0) {
      modalApi.confirm({
        title: 'Confirm sale warnings',
        content: calcResult.warnings.map((w) => w.message).join(' '),
        okText: 'Save anyway',
        cancelText: 'Review sale',
        onOk: async () => {
          await submitSale(values, true);
        },
      });
      return;
    }
    await submitSale(values, false);
  };

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}
      {modalContextHolder}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
          gap: 12,
        }}
      >
        <Space size={12}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/sales')}
          >
            Back
          </Button>
          <Typography.Title
            level={2}
            style={{ fontSize: 20, fontWeight: 600, margin: 0 }}
          >
            New sale
          </Typography.Title>
        </Space>

        <Button
          type="primary"
          loading={createMutation.isPending}
          onClick={() => form.submit()}
        >
          Save sale
        </Button>
      </div>

      {formError && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title={formError}
        />
      )}

      {calcResult?.blocks && calcResult.blocks.length > 0 && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          title="Cannot save sale"
          description={calcResult.blocks.map((b) => b.message).join(' ')}
        />
      )}

      {calcResult?.warnings && calcResult.warnings.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title="Warnings"
          description={calcResult.warnings.map((w) => w.message).join(' ')}
        />
      )}

      <Form<SaleFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          date: dayjs(),
          lines: [{}],
          settlements: [{ type: 'cash', amount: '0.00' }],
        }}
        onValuesChange={(_, allValues) => {
          triggerCalculate(allValues);
        }}
        onFinish={(values) => {
          void handleFinish(values);
        }}
      >
        <Card
          title="Header"
          style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12} md={5}>
              <Form.Item
                name="date"
                label="Date"
                rules={[{ required: true, message: 'Date is required' }]}
              >
                <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="customer_id" label="Customer">
                <PartySelect
                  customerOnly
                  allowClear
                  placeholder="Search customer (blank = walk-in)"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="salesperson_id" label="Salesperson">
                <Select
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder="Optional"
                  options={salespersonOptions}
                  loading={salespersonsQuery.isFetching}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={5}>
              <Form.Item name="ref_no" label="Ref no. (Paper bill no.)">
                <Input placeholder="Optional" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remarks" label="Remarks" style={{ marginBottom: 0 }}>
            <Input.TextArea rows={2} placeholder="Optional remarks" />
          </Form.Item>
        </Card>

        <Card
          title="Lines"
          style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
        >
          <Form.List
            name="lines"
            rules={[
              {
                validator: async (_, lines) => {
                  if (!lines || lines.length < 1) {
                    return Promise.reject(
                      new Error('Add at least one sale line'),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <>
                {fields.map(({ key, name, ...restField }, index) => {
                  const calcLine = calcResult?.lines?.[index];
                  return (
                    <div
                      key={key}
                      style={{
                        border: `1px solid ${token.colorBorderSecondary}`,
                        borderRadius: token.borderRadius,
                        padding: 12,
                        marginBottom: 12,
                      }}
                    >
                      <Row gutter={12} align="top">
                        <Col xs={24} md={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'item_id']}
                            label="Item"
                            rules={[
                              { required: true, message: 'Item is required' },
                            ]}
                          >
                            <ItemSearchSelect />
                          </Form.Item>
                        </Col>
                        <Col xs={12} md={3}>
                          <Form.Item
                            {...restField}
                            name={[name, 'quantity']}
                            label="Quantity"
                            rules={[
                              {
                                required: true,
                                message: 'Required',
                              },
                              {
                                pattern: QUANTITY_REGEX,
                                message: 'Invalid qty',
                              },
                            ]}
                          >
                            <Input placeholder="0.00" />
                          </Form.Item>
                        </Col>
                        <Col xs={12} md={4}>
                          <Form.Item
                            {...restField}
                            name={[name, 'unit_price']}
                            label="Unit price (Rs)"
                            rules={[
                              {
                                required: true,
                                message: 'Required',
                              },
                              {
                                pattern: MONEY_REGEX,
                                message: 'Invalid amount',
                              },
                            ]}
                          >
                            <Input placeholder="0.00" />
                          </Form.Item>
                        </Col>
                        <Col xs={12} md={4}>
                          <Form.Item
                            {...restField}
                            name={[name, 'discount_type']}
                            label="Discount type"
                          >
                            <Select
                              allowClear
                              placeholder="None"
                              options={DISCOUNT_TYPE_OPTIONS}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={10} md={4}>
                          <Form.Item
                            {...restField}
                            name={[name, 'discount_value']}
                            label="Discount"
                            rules={[
                              {
                                pattern: MONEY_REGEX,
                                message: 'Invalid',
                              },
                            ]}
                          >
                            <Input placeholder="0.00" />
                          </Form.Item>
                        </Col>
                        <Col xs={2} md={1} style={{ paddingTop: 30 }}>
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
                      {calcLine && (
                        <Space size={16} wrap>
                          <Typography.Text type="secondary">
                            Line amount: {formatMoney(calcLine.line_amount, true)}
                          </Typography.Text>
                          <Typography.Text type="secondary">
                            Discount: {formatMoney(calcLine.discount_amount, true)}
                          </Typography.Text>
                          <Typography.Text strong>
                            Net: {formatMoney(calcLine.net_amount, true)}
                          </Typography.Text>
                          <Typography.Text type="secondary">
                            Unit cost: {formatMoney(calcLine.unit_cost, true)}
                          </Typography.Text>
                          <Typography.Text type="secondary">
                            Gross profit:{' '}
                            {formatMoney(calcLine.gross_profit, true)}
                          </Typography.Text>
                          {calcLine.below_cost && (
                            <Tag color="warning" style={{ margin: 0 }}>
                              Below cost
                            </Tag>
                          )}
                        </Space>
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
        </Card>

        <Row gutter={16}>
          <Col xs={24} lg={10}>
            <Card
              title="Bill discount"
              style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
            >
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item
                    name="bill_discount_type"
                    label="Bill discount type"
                  >
                    <Select
                      allowClear
                      placeholder="None"
                      options={DISCOUNT_TYPE_OPTIONS}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="bill_discount_value"
                    label="Bill discount value"
                    rules={[
                      { pattern: MONEY_REGEX, message: 'Invalid amount' },
                    ]}
                  >
                    <Input placeholder="0.00" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col xs={24} lg={14}>
            <Card
              title="Settlements"
              style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
            >
              <Form.List
                name="settlements"
                rules={[
                  {
                    validator: async (_, settlements) => {
                      if (!settlements || settlements.length < 1) {
                        return Promise.reject(
                          new Error('Add at least one settlement'),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                {(fields, { add, remove }, { errors }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row key={key} gutter={8} align="top">
                        <Col xs={24} sm={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'type']}
                            label="Type"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Select options={SETTLEMENT_TYPE_OPTIONS} />
                          </Form.Item>
                        </Col>
                        <Col xs={12} sm={8}>
                          <Form.Item
                            noStyle
                            shouldUpdate={(prev, cur) =>
                              prev.settlements?.[name]?.type !==
                              cur.settlements?.[name]?.type
                            }
                          >
                            {({ getFieldValue }) => {
                              const type = getFieldValue([
                                'settlements',
                                name,
                                'type',
                              ]) as SaleSettlementType | undefined;
                              return (
                                <Form.Item
                                  {...restField}
                                  name={[name, 'cash_account_id']}
                                  label="Cash account"
                                  rules={
                                    type === 'cash'
                                      ? [
                                          {
                                            required: true,
                                            message: 'Required for cash',
                                          },
                                        ]
                                      : []
                                  }
                                >
                                  <Select
                                    disabled={type !== 'cash'}
                                    placeholder={
                                      type === 'cash' ? 'Select account' : '-'
                                    }
                                    options={cashAccountOptions}
                                    loading={cashAccountsQuery.isFetching}
                                  />
                                </Form.Item>
                              );
                            }}
                          </Form.Item>
                        </Col>
                        <Col xs={10} sm={7}>
                          <Form.Item
                            {...restField}
                            name={[name, 'amount']}
                            label="Amount (Rs)"
                            rules={[
                              { required: true, message: 'Required' },
                              { pattern: MONEY_REGEX, message: 'Invalid' },
                            ]}
                          >
                            <Input placeholder="0.00" />
                          </Form.Item>
                        </Col>
                        <Col xs={2} sm={1} style={{ paddingTop: 30 }}>
                          {fields.length > 1 && (
                            <Button
                              type="text"
                              danger
                              icon={<MinusCircleOutlined />}
                              aria-label="Remove settlement"
                              onClick={() => remove(name)}
                            />
                          )}
                        </Col>
                      </Row>
                    ))}
                    <Form.ErrorList errors={errors} />
                    <Button
                      type="dashed"
                      icon={<PlusOutlined />}
                      onClick={() => add({ type: 'cash', amount: '0.00' })}
                      block
                    >
                      Add settlement
                    </Button>
                  </>
                )}
              </Form.List>
            </Card>
          </Col>
        </Row>

        <Card
          title={
            <Space size={8}>
              <span>Summary</span>
              {calculateMutation.isPending && <Spin size="small" />}
            </Space>
          }
          style={{ borderRadius: token.borderRadiusLG }}
        >
          {calcError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 12 }}
              title={calcError}
            />
          )}
          <Descriptions column={{ xs: 1, sm: 2, md: 3 }} size="small">
            <Descriptions.Item label="Gross total (Rs)">
              {formatMoney(calcResult?.gross_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Line discounts (Rs)">
              {formatMoney(calcResult?.line_discount_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Bill discount (Rs)">
              {formatMoney(calcResult?.bill_discount_amount)}
            </Descriptions.Item>
            <Descriptions.Item label="Net total (Rs)">
              <Typography.Text strong>
                {formatMoney(calcResult?.net_total)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Settlement total (Rs)">
              {formatMoney(calcResult?.settlement_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Settlement difference (Rs)">
              {formatMoney(calcResult?.settlement_difference)}
            </Descriptions.Item>
            {calcResult?.cost_total !== undefined && (
              <Descriptions.Item label="Cost total (Rs)">
                {formatMoney(calcResult.cost_total)}
              </Descriptions.Item>
            )}
            {calcResult?.gross_profit !== undefined && (
              <Descriptions.Item label="Gross profit (Rs)">
                {formatMoney(calcResult.gross_profit)}
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      </Form>
    </div>
  );
}
