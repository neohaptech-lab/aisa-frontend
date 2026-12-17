import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input, Spin } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { parseApiError } from '../../api/errors';
import { useAllPartners, useChangeRatios } from '../../api/partners';
import {
  formatHundredths,
  HUNDRED_PERCENT,
  parseHundredths,
  sumHundredths,
} from '../../utils/decimal';
import { applyApiFieldErrors } from '../stock/applyFieldErrors';

interface ShareRow {
  partner_id: number;
  share_percent: string;
}

interface FormValues {
  effective_date: Dayjs;
  shares: ShareRow[];
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function RatioFormDrawer({ open, onClose, onSaved }: Props) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const partnersQuery = useAllPartners();
  const mutation = useChangeRatios();
  const shares = Form.useWatch('shares', form);

  const activePartners = (partnersQuery.data ?? []).filter((p) => p.is_active);
  const names = new Map(activePartners.map((p) => [p.id, p.name]));

  useEffect(() => {
    if (!open || !partnersQuery.data) {
      return;
    }
    form.resetFields();
    form.setFieldsValue({
      effective_date: dayjs(),
      shares: partnersQuery.data
        .filter((p) => p.is_active)
        .map((p) => ({ partner_id: p.id, share_percent: p.share_percent })),
    });
    setFormError(null);
  }, [open, partnersQuery.data, form]);

  const total = sumHundredths((shares ?? []).map((row) => row?.share_percent));
  const allValid = (shares ?? []).every(
    (row) => parseHundredths(row?.share_percent) !== null,
  );
  const canSave =
    (shares ?? []).length > 0 && allValid && total === HUNDRED_PERCENT;

  const handleFinish = async (values: FormValues) => {
    setFormError(null);
    try {
      await mutation.mutateAsync({
        effective_date: values.effective_date.format('YYYY-MM-DD'),
        shares: values.shares.map((row) => ({
          partner_id: row.partner_id,
          share_percent: row.share_percent.trim(),
        })),
      });
      onSaved();
      onClose();
    } catch (error) {
      setFormError(
        applyApiFieldErrors(form, error, ['effective_date', 'shares']),
      );
    }
  };

  return (
    <Drawer
      title="Change sharing ratios"
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={mutation.isPending}
            disabled={!canSave}
            onClick={() => form.submit()}
          >
            Save ratios
          </Button>
        </div>
      }
    >
      {partnersQuery.isPending ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : partnersQuery.isError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load partners"
          description={parseApiError(partnersQuery.error).message}
          action={
            <Button size="small" onClick={() => void partnersQuery.refetch()}>
              Retry
            </Button>
          }
        />
      ) : (
        <>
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
              name="effective_date"
              label="Effective date"
              rules={[{ required: true, message: 'Effective date is required' }]}
            >
              <DatePicker format="DD-MMM-YYYY" allowClear={false} />
            </Form.Item>
            <Form.List name="shares">
              {(fields) =>
                fields.map((field) => {
                  const partnerId = form.getFieldValue([
                    'shares',
                    field.name,
                    'partner_id',
                  ]) as number | undefined;
                  return (
                    <Form.Item
                      key={field.key}
                      label={
                        partnerId !== undefined
                          ? (names.get(partnerId) ?? `Partner ${partnerId}`)
                          : 'Partner'
                      }
                      name={[field.name, 'share_percent']}
                      rules={[
                        {
                          required: true,
                          whitespace: true,
                          message: 'Share percent is required',
                        },
                        {
                          validator: async (_, value: string | undefined) => {
                            if (value?.trim() && parseHundredths(value) === null) {
                              throw new Error(
                                'Enter a percentage with up to 2 decimal places',
                              );
                            }
                          },
                        },
                      ]}
                    >
                      <Input inputMode="decimal" suffix="%" />
                    </Form.Item>
                  );
                })
              }
            </Form.List>
          </Form>
          <Alert
            type={canSave ? 'success' : 'warning'}
            showIcon
            title={`Total: ${formatHundredths(total)}`}
            description={
              canSave ? undefined : 'The shares must total exactly 100.00.'
            }
          />
        </>
      )}
    </Drawer>
  );
}
