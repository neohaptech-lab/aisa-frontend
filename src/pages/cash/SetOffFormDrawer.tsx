import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Descriptions,
  Drawer,
  Form,
  Input,
  Spin,
  theme,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import { usePartyBalances } from '../../api/parties';
import { useCreateSetOff, type SetOff } from '../../api/setoffs';
import { PartySelect } from '../../components/PartySelect';
import { formatMoney } from '../../utils/format';
import { MONEY_INPUT_PATTERN } from '../../utils/moneyString';

interface FormValues {
  date: Dayjs;
  party_id: number;
  amount: string;
  remarks?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (setOff: SetOff) => void;
}

export function SetOffFormDrawer({ open, onClose, onSaved }: Props) {
  const { token } = theme.useToken();
  const [form] = Form.useForm<FormValues>();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const partyId = Form.useWatch('party_id', form);
  const balancesQuery = usePartyBalances(
    partyId ?? null,
    open && typeof partyId === 'number',
  );
  const createMutation = useCreateSetOff();

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ date: dayjs() });
      setSubmitError(null);
    }
  }, [open, form]);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    setSubmitError(null);

    try {
      const saved = await createMutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        party_id: values.party_id,
        amount: values.amount.trim(),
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
      setSubmitError(apiErr.message);
    }
  };

  return (
    <Drawer
      title="New credit set-off"
      placement="right"
      width={520}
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
              void handleSubmit();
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

      <Form form={form} layout="vertical">
        <Form.Item
          name="date"
          label="Date"
          rules={[{ required: true, message: 'Date is required' }]}
        >
          <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="party_id"
          label="Party"
          rules={[{ required: true, message: 'Party is required' }]}
        >
          <PartySelect placeholder="Search and select party" />
        </Form.Item>

        {typeof partyId === 'number' && (
          <Card
            size="small"
            style={{
              marginBottom: 16,
              borderColor: token.colorBorderSecondary,
            }}
          >
            {balancesQuery.isPending ? (
              <Spin size="small" />
            ) : balancesQuery.isError || !balancesQuery.data ? (
              <Alert
                type="error"
                showIcon
                title="Unable to load party balances"
                description={parseApiError(balancesQuery.error).message}
              />
            ) : (
              <Descriptions column={2} size="small">
                <Descriptions.Item label="Receivable (Rs)">
                  {formatMoney(balancesQuery.data.receivable)}
                </Descriptions.Item>
                <Descriptions.Item label="Payable (Rs)">
                  {formatMoney(balancesQuery.data.payable)}
                </Descriptions.Item>
              </Descriptions>
            )}
          </Card>
        )}

        <Form.Item
          name="amount"
          label="Set-off amount (Rs)"
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Set-off amount is required',
            },
            {
              pattern: MONEY_INPUT_PATTERN,
              message: 'Enter a valid amount (up to 2 decimals)',
            },
          ]}
        >
          <Input placeholder="0.00" />
        </Form.Item>

        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} placeholder="Optional remarks" />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
