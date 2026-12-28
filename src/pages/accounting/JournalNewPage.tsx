import { useState } from 'react';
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
  Row,
  Space,
  Tag,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';
import type { Account } from '../../api/accounts';
import { useCreateJournal, type JournalInput } from '../../api/journals';
import { PartySelect } from '../../components/PartySelect';
import { formatMoney } from '../../utils/format';
import {
  hundredthsToMoneyString,
  parseMoneyToHundredths,
  sumMoneyHundredths,
} from '../../utils/moneyMath';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';
import { PostableAccountSelect } from './PostableAccountSelect';

const MONEY_REGEX = /^\d{1,12}(\.\d{1,2})?$/;

interface JournalLineFormValue {
  account_id?: number;
  party_id?: number | null;
  remarks?: string;
  debit?: string;
  credit?: string;
}

interface JournalFormValues {
  date: Dayjs;
  narration: string;
  ref_no?: string;
  lines: JournalLineFormValue[];
}

function toNullIfEmpty(value: string | undefined): string | null {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeMoneyOrZero(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : '0.00';
}

export function JournalNewPage() {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const [form] = Form.useForm<JournalFormValues>();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  const [formError, setFormError] = useState<string | null>(null);
  const [accountMetaById, setAccountMetaById] = useState<
    Record<number, Account>
  >({});

  const createMutation = useCreateJournal();
  const watchedLines = Form.useWatch('lines', form) ?? [];

  const totalDebit = sumMoneyHundredths(watchedLines.map((l) => l?.debit));
  const totalCredit = sumMoneyHundredths(watchedLines.map((l) => l?.credit));
  const diffCents = totalDebit.cents - totalCredit.cents;
  const absDiffFormatted = hundredthsToMoneyString(
    diffCents < 0n ? -diffCents : diffCents,
  );
  const isBalanced =
    totalDebit.cents > 0n && totalDebit.cents === totalCredit.cents;

  const handleFinish = async (values: JournalFormValues) => {
    setFormError(null);

    const payload: JournalInput = {
      date: values.date.format('YYYY-MM-DD'),
      narration: values.narration.trim(),
      ref_no: toNullIfEmpty(values.ref_no),
      lines: values.lines.map((line) => ({
        account_id: line.account_id as number,
        party_id: line.party_id ?? null,
        debit: normalizeMoneyOrZero(line.debit),
        credit: normalizeMoneyOrZero(line.credit),
        remarks: toNullIfEmpty(line.remarks),
      })),
    };

    try {
      const created = await createMutation.mutateAsync(payload);
      if (created.warnings && created.warnings.length > 0) {
        notificationApi.warning({
          title: 'Journal voucher warnings',
          description: created.warnings.map((w) => w.message).join(' '),
        });
      }
      messageApi.success('Journal voucher saved');
      navigate('/accounting/journals');
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, [
          'date',
          'narration',
          'ref_no',
          'lines',
        ]),
      );
    }
  };

  const validateLineAmounts = async (lineIndex: number, side: 'debit' | 'credit') => {
    const line = form.getFieldValue(['lines', lineIndex]) as
      | JournalLineFormValue
      | undefined;
    const rawValue = ((side === 'debit' ? line?.debit : line?.credit) ?? '').trim();
    const otherRaw = ((side === 'debit' ? line?.credit : line?.debit) ?? '').trim();

    if (rawValue && !MONEY_REGEX.test(rawValue)) {
      throw new Error('Enter a valid amount (e.g. 1250.00)');
    }

    const thisCents = parseMoneyToHundredths(rawValue) ?? 0n;
    const otherCents = parseMoneyToHundredths(otherRaw) ?? 0n;

    if (thisCents > 0n && otherCents > 0n) {
      throw new Error('Enter either debit or credit, not both');
    }
    if (thisCents === 0n && otherCents === 0n && side === 'debit') {
      throw new Error('Enter debit or credit');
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
            onClick={() => navigate('/accounting/journals')}
          >
            Back
          </Button>
          <Typography.Title
            level={2}
            style={{ fontSize: 20, fontWeight: 600, margin: 0 }}
          >
            New journal voucher
          </Typography.Title>
        </Space>

        <Button
          type="primary"
          disabled={!isBalanced}
          loading={createMutation.isPending}
          onClick={() => form.submit()}
        >
          Save journal voucher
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

      <Form<JournalFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          date: dayjs(),
          lines: [{}, {}],
        }}
        onFinish={(values) => {
          void handleFinish(values);
        }}
      >
        <Card
          title="Voucher details"
          style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="date"
                label="Date"
                rules={[{ required: true, message: 'Date is required' }]}
              >
                <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="ref_no" label="Ref no.">
                <Input placeholder="Optional paper voucher no." />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="narration"
                label="Narration"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: 'Narration is required',
                  },
                ]}
              >
                <Input placeholder="Describe the journal entry" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card
          title="Journal lines"
          style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
        >
          <Form.List
            name="lines"
            rules={[
              {
                validator: async (_, lines) => {
                  if (!lines || lines.length < 2) {
                    throw new Error('At least two journal lines are required');
                  }
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <>
                {fields.map((field, index) => {
                  const currentAccountId = watchedLines[index]?.account_id;
                  const accountMeta =
                    currentAccountId !== undefined
                      ? accountMetaById[currentAccountId]
                      : undefined;
                  const requiresParty = Boolean(accountMeta?.party_sub_ledger);

                  return (
                    <Row
                      key={field.key}
                      gutter={12}
                      align="top"
                      style={{ marginBottom: 8 }}
                    >
                      <Col xs={24} md={requiresParty ? 6 : 8}>
                        <Form.Item
                          name={[field.name, 'account_id']}
                          label={index === 0 ? 'Account' : undefined}
                          rules={[
                            {
                              required: true,
                              message: 'Account is required',
                            },
                          ]}
                        >
                          <PostableAccountSelect
                            onSelectAccount={(account) => {
                              if (account) {
                                setAccountMetaById((prev) => ({
                                  ...prev,
                                  [account.id]: account,
                                }));
                              }
                              if (!account?.party_sub_ledger) {
                                form.setFieldValue(
                                  ['lines', index, 'party_id'],
                                  undefined,
                                );
                              }
                            }}
                          />
                        </Form.Item>
                      </Col>

                      {requiresParty && (
                        <Col xs={24} md={4}>
                          <Form.Item
                            name={[field.name, 'party_id']}
                            label={index === 0 ? 'Party' : undefined}
                            rules={[
                              {
                                required: true,
                                message: 'Party is required',
                              },
                            ]}
                          >
                            <PartySelect placeholder="Select party" />
                          </Form.Item>
                        </Col>
                      )}

                      <Col xs={24} md={requiresParty ? 5 : 7}>
                        <Form.Item
                          name={[field.name, 'remarks']}
                          label={index === 0 ? 'Description' : undefined}
                        >
                          <Input placeholder="Line description" />
                        </Form.Item>
                      </Col>

                      <Col xs={10} md={4}>
                        <Form.Item
                          name={[field.name, 'debit']}
                          label={index === 0 ? 'Debit (Rs)' : undefined}
                          dependencies={[['lines', field.name, 'credit']]}
                          rules={[
                            {
                              validator: () =>
                                validateLineAmounts(index, 'debit'),
                            },
                          ]}
                        >
                          <Input
                            placeholder="0.00"
                            style={{ textAlign: 'right' }}
                          />
                        </Form.Item>
                      </Col>

                      <Col xs={10} md={4}>
                        <Form.Item
                          name={[field.name, 'credit']}
                          label={index === 0 ? 'Credit (Rs)' : undefined}
                          dependencies={[['lines', field.name, 'debit']]}
                          rules={[
                            {
                              validator: () =>
                                validateLineAmounts(index, 'credit'),
                            },
                          ]}
                        >
                          <Input
                            placeholder="0.00"
                            style={{ textAlign: 'right' }}
                          />
                        </Form.Item>
                      </Col>

                      <Col
                        xs={4}
                        md={1}
                        style={{ paddingTop: index === 0 ? 30 : 4 }}
                      >
                        <Button
                          type="text"
                          danger
                          icon={<MinusCircleOutlined />}
                          disabled={fields.length <= 2}
                          onClick={() => remove(field.name)}
                          aria-label="Remove line"
                        />
                      </Col>
                    </Row>
                  );
                })}

                <Form.ErrorList errors={errors} />

                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={() => add({})}
                >
                  Add line
                </Button>
              </>
            )}
          </Form.List>
        </Card>

        <Card style={{ borderRadius: token.borderRadiusLG }}>
          <Descriptions size="small" column={{ xs: 1, sm: 4 }}>
            <Descriptions.Item label="Total debit (Rs)">
              <Typography.Text strong>
                {formatMoney(totalDebit.formatted, true)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Total credit (Rs)">
              <Typography.Text strong>
                {formatMoney(totalCredit.formatted, true)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Difference (Rs)">
              <Typography.Text strong>
                {formatMoney(absDiffFormatted, true)}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              {totalDebit.cents === 0n && totalCredit.cents === 0n ? (
                <Tag color="default" style={{ margin: 0 }}>
                  Enter amounts
                </Tag>
              ) : isBalanced ? (
                <Tag color="success" style={{ margin: 0 }}>
                  Balanced
                </Tag>
              ) : (
                <Tag color="error" style={{ margin: 0 }}>
                  Out of balance
                </Tag>
              )}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </Form>
    </div>
  );
}
