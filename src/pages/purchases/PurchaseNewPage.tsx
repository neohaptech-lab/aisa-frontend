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
  Descriptions,
  DatePicker,
  Divider,
  Form,
  Input,
  Row,
  Select,
  Space,
  Spin,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useCashAccounts } from '../../api/cash';
import {
  useCalculatePurchase,
  useCreatePurchase,
  type DiscountType,
  type PurchaseCalculateResponse,
  type PurchaseInput,
  type PurchaseSettlementType,
} from '../../api/purchases';
import { AccountSelect } from '../../components/AccountSelect';
import { PartySelect } from '../../components/PartySelect';
import { formatMoney } from '../../utils/format';
import { ItemSearchSelect } from '../items/ItemSearchSelect';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;
const MONEY_REGEX = /^-?\d{1,12}(\.\d{1,2})?$/;

const DISCOUNT_TYPE_OPTIONS: { value: DiscountType; label: string }[] = [
  { value: 'percent', label: 'Percent (%)' },
  { value: 'amount', label: 'Amount (Rs)' },
];

const SETTLEMENT_TYPE_OPTIONS: {
  value: PurchaseSettlementType;
  label: string;
}[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'credit', label: 'Credit (Payable)' },
  { value: 'party_receivable', label: 'Party receivable' },
];

interface LineFormValue {
  item_id?: number;
  quantity?: string;
  unit_price?: string;
  discount_type?: DiscountType | null;
  discount_value?: string;
}

interface DirectCostFormValue {
  account_id?: number;
  amount?: string;
  paid_from_cash_account_id?: number | null;
}

interface SettlementFormValue {
  type?: PurchaseSettlementType;
  amount?: string;
  cash_account_id?: number | null;
}

interface PurchaseFormValues {
  date: Dayjs;
  supplier_id?: number;
  ref_no?: string;
  remarks?: string;
  bill_discount_type?: DiscountType | null;
  bill_discount_value?: string;
  lines: LineFormValue[];
  direct_costs: DirectCostFormValue[];
  settlements: SettlementFormValue[];
}

function toNullIfEmpty(value: string | undefined): string | null {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}

function buildCalculatePayload(
  values: PurchaseFormValues,
): PurchaseInput | null {
  if (!values.date || !values.supplier_id || !values.lines?.length) {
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

  const directCosts = (values.direct_costs ?? [])
    .filter(
      (cost) =>
        cost.account_id !== undefined &&
        MONEY_REGEX.test((cost.amount ?? '').trim()),
    )
    .map((cost) => ({
      account_id: cost.account_id as number,
      amount: (cost.amount ?? '').trim(),
      paid_from_cash_account_id: cost.paid_from_cash_account_id ?? null,
    }));

  const settlements = (values.settlements ?? [])
    .filter(
      (s) =>
        s.type !== undefined &&
        MONEY_REGEX.test((s.amount ?? '').trim()) &&
        (s.type !== 'cash' || s.cash_account_id !== undefined),
    )
    .map((s) => ({
      type: s.type as PurchaseSettlementType,
      amount: (s.amount ?? '').trim(),
      ...(s.type === 'cash' ? { cash_account_id: s.cash_account_id ?? null } : {}),
    }));

  const billDiscVal = (values.bill_discount_value ?? '').trim();

  return {
    date: values.date.format('YYYY-MM-DD'),
    supplier_id: values.supplier_id,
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
    direct_costs: directCosts,
    settlements,
  };
}

export function PurchaseNewPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const [form] = Form.useForm<PurchaseFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [formError, setFormError] = useState<string | null>(null);
  const [calcResult, setCalcResult] =
    useState<PurchaseCalculateResponse | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);

  const calcTimerRef = useRef<number | null>(null);
  const lastWarnSigRef = useRef<string>('');

  const cashAccountsQuery = useCashAccounts();
  const calculateMutation = useCalculatePurchase();
  const createMutation = useCreatePurchase();

  const cashAccountOptions = useMemo(
    () =>
      (cashAccountsQuery.data ?? []).map((acc) => ({
        value: acc.id,
        label: acc.name,
      })),
    [cashAccountsQuery.data],
  );

  const triggerCalculate = useCallback(
    (values: PurchaseFormValues) => {
      if (calcTimerRef.current !== null) {
        window.clearTimeout(calcTimerRef.current);
      }
      const payload = buildCalculatePayload(values);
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
                title: 'Purchase calculation warnings',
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

  const handleFinish = async (values: PurchaseFormValues) => {
    setFormError(null);
    const billDiscVal = (values.bill_discount_value ?? '').trim();

    const payload: PurchaseInput = {
      date: values.date.format('YYYY-MM-DD'),
      supplier_id: values.supplier_id as number,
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
      direct_costs: (values.direct_costs ?? []).map((cost) => ({
        account_id: cost.account_id as number,
        amount: (cost.amount ?? '').trim(),
        paid_from_cash_account_id: cost.paid_from_cash_account_id ?? null,
      })),
      settlements: values.settlements.map((s) => ({
        type: s.type as PurchaseSettlementType,
        amount: (s.amount ?? '').trim(),
        ...(s.type === 'cash'
          ? { cash_account_id: s.cash_account_id ?? null }
          : {}),
      })),
    };

    try {
      await createMutation.mutateAsync(payload);
      messageApi.success('Purchase saved');
      navigate('/purchases');
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'supplier_id',
          'ref_no',
          'remarks',
          'bill_discount_type',
          'bill_discount_value',
          'lines',
          'direct_costs',
          'settlements',
        ]),
      );
    }
  };

  return (
    <div>
      {messageContextHolder}
      {notificationContextHolder}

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
            onClick={() => navigate('/purchases')}
          >
            Back
          </Button>
          <Typography.Title
            level={2}
            style={{ fontSize: 20, fontWeight: 600, margin: 0 }}
          >
            New purchase
          </Typography.Title>
        </Space>

        <Button
          type="primary"
          loading={createMutation.isPending}
          onClick={() => form.submit()}
        >
          Save purchase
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
          title="Cannot save purchase"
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

      <Form<PurchaseFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          date: dayjs(),
          lines: [{}],
          direct_costs: [],
          settlements: [{ type: 'credit', amount: '0.00' }],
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
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="date"
                label="Date"
                rules={[{ required: true, message: 'Date is required' }]}
              >
                <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={10}>
              <Form.Item
                name="supplier_id"
                label="Supplier"
                rules={[{ required: true, message: 'Supplier is required' }]}
              >
                <PartySelect
                  supplierOnly
                  placeholder="Search and select supplier"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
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
                      new Error('Add at least one purchase line'),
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
          <Col xs={24} lg={12}>
            <Card
              title="Bill discount & direct costs"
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

              <Divider style={{ margin: '12px 0' }} />

              <Typography.Text
                strong
                style={{ display: 'block', marginBottom: 8 }}
              >
                Direct costs
              </Typography.Text>
              <Form.List name="direct_costs">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row key={key} gutter={8} align="top">
                        <Col xs={24} sm={10}>
                          <Form.Item
                            {...restField}
                            name={[name, 'account_id']}
                            label="Expense account"
                            rules={[
                              { required: true, message: 'Account required' },
                            ]}
                          >
                            <AccountSelect accountType="expense" />
                          </Form.Item>
                        </Col>
                        <Col xs={12} sm={6}>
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
                        <Col xs={10} sm={7}>
                          <Form.Item
                            {...restField}
                            name={[name, 'paid_from_cash_account_id']}
                            label="Paid from"
                          >
                            <Select
                              allowClear
                              placeholder="Payable"
                              options={cashAccountOptions}
                              loading={cashAccountsQuery.isFetching}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={2} sm={1} style={{ paddingTop: 30 }}>
                          <Button
                            type="text"
                            danger
                            icon={<MinusCircleOutlined />}
                            aria-label="Remove direct cost"
                            onClick={() => remove(name)}
                          />
                        </Col>
                      </Row>
                    ))}
                    <Button
                      type="dashed"
                      icon={<PlusOutlined />}
                      onClick={() => add({})}
                      block
                    >
                      Add direct cost
                    </Button>
                  </>
                )}
              </Form.List>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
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
                              ]) as PurchaseSettlementType | undefined;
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
            <Descriptions.Item label="Direct costs (Rs)">
              {formatMoney(calcResult?.direct_cost_total)}
            </Descriptions.Item>
            <Descriptions.Item label="Net total (Rs)">
              <Typography.Text strong>
                {formatMoney(calcResult?.net_total)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Settlement difference (Rs)">
              {formatMoney(calcResult?.settlement_difference)}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </Form>
    </div>
  );
}
