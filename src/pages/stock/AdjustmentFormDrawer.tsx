import { useEffect, useState } from 'react';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Alert, Button, DatePicker, Drawer, Form, Input, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import {
  ADJUSTMENT_REASON_LABELS,
  useCreateStockAdjustment,
  type AdjustmentDirection,
  type AdjustmentReason,
  type StockAdjustment,
} from '../../api/stockAdjustments';
import { ItemSearchSelect } from '../items/ItemSearchSelect';
import { applyApiFieldErrors } from './applyFieldErrors';

const QUANTITY_REGEX = /^\d{1,10}(\.\d{1,2})?$/;

interface LineValues {
  item_id?: number;
  direction?: AdjustmentDirection;
  quantity?: string;
}

interface FormValues {
  date: Dayjs;
  reason?: AdjustmentReason;
  remarks?: string;
  lines: LineValues[];
}

const REASON_OPTIONS = (
  Object.keys(ADJUSTMENT_REASON_LABELS) as AdjustmentReason[]
).map((value) => ({ value, label: ADJUSTMENT_REASON_LABELS[value] }));

const DIRECTION_OPTIONS = [
  { value: 'increase', label: 'Increase' },
  { value: 'decrease', label: 'Decrease' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (adjustment: StockAdjustment) => void;
}

export function AdjustmentFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const createMutation = useCreateStockAdjustment();

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ date: dayjs(), lines: [{}] });
      setFormError(null);
    }
  }, [open, form]);

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    try {
      const saved = await createMutation.mutateAsync({
        date: values.date.format('YYYY-MM-DD'),
        reason: values.reason as AdjustmentReason,
        remarks: (values.remarks ?? '').trim(),
        lines: values.lines.map((line) => ({
          item_id: line.item_id as number,
          direction: line.direction as AdjustmentDirection,
          quantity: (line.quantity ?? '').trim(),
        })),
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, ['date', 'reason', 'remarks', 'lines']),
      );
    }
  };

  return (
    <Drawer
      title="New adjustment"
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
            Save adjustment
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

      <Form<FormValues>
        form={form}
        layout="vertical"
        onFinish={(values) => {
          void handleFinish(values);
        }}
      >
        <Form.Item
          name="date"
          label="Date"
          rules={[{ required: true, message: 'Date is required' }]}
        >
          <DatePicker format="DD-MMM-YYYY" allowClear={false} />
        </Form.Item>

        <Form.Item
          name="reason"
          label="Reason"
          rules={[{ required: true, message: 'Reason is required' }]}
        >
          <Select placeholder="Select reason" options={REASON_OPTIONS} />
        </Form.Item>

        <Form.Item
          name="remarks"
          label="Remarks"
          rules={[
            { required: true, whitespace: true, message: 'Remarks are required' },
          ]}
        >
          <Input.TextArea rows={2} />
        </Form.Item>

        <Form.List
          name="lines"
          rules={[
            {
              validator: async (_, lines: LineValues[] | undefined) => {
                if (!lines || lines.length < 1) {
                  throw new Error('Add at least one line');
                }
              },
            },
          ]}
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              {fields.map((field) => (
                <div
                  key={field.key}
                  style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}
                >
                  <Form.Item
                    name={[field.name, 'item_id']}
                    label={field.name === 0 ? 'Item' : undefined}
                    rules={[{ required: true, message: 'Item is required' }]}
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    <ItemSearchSelect active={open} />
                  </Form.Item>
                  <Form.Item
                    name={[field.name, 'direction']}
                    label={field.name === 0 ? 'Direction' : undefined}
                    rules={[{ required: true, message: 'Select direction' }]}
                    style={{ width: 130 }}
                  >
                    <Select placeholder="Direction" options={DIRECTION_OPTIONS} />
                  </Form.Item>
                  <Form.Item
                    name={[field.name, 'quantity']}
                    label={field.name === 0 ? 'Quantity' : undefined}
                    rules={[
                      { required: true, whitespace: true, message: 'Required' },
                      {
                        validator: async (_, value: string | undefined) => {
                          const trimmed = value?.trim() ?? '';
                          if (trimmed && !QUANTITY_REGEX.test(trimmed)) {
                            throw new Error('Up to 2 decimals');
                          }
                        },
                      },
                    ]}
                    style={{ width: 110 }}
                  >
                    <Input inputMode="decimal" />
                  </Form.Item>
                  <Button
                    type="text"
                    aria-label="Remove line"
                    icon={<MinusCircleOutlined />}
                    disabled={fields.length <= 1}
                    onClick={() => remove(field.name)}
                    style={{ marginTop: field.name === 0 ? 30 : 0 }}
                  />
                </div>
              ))}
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
