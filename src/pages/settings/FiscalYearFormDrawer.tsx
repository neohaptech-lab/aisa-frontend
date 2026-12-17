import { useEffect, useState } from 'react';
import { Alert, Button, DatePicker, Drawer, Form, Input } from 'antd';
import type { Dayjs } from 'dayjs';
import { parseApiError, parseApiFieldErrors } from '../../api/errors';
import { useCreateFiscalYear, type FiscalYear } from '../../api/fiscalYears';

interface FiscalYearFormValues {
  name: string;
  start_date: Dayjs;
  end_date: Dayjs;
}

type FormFieldName = keyof FiscalYearFormValues;

const DIRECT_FIELD_NAMES = new Set<FormFieldName>([
  'name',
  'start_date',
  'end_date',
]);

interface FiscalYearFormDrawerProps {
  open: boolean;
  onClose: () => void;
  onSaved: (fiscalYear: FiscalYear) => void;
}

export function FiscalYearFormDrawer({
  open,
  onClose,
  onSaved,
}: FiscalYearFormDrawerProps) {
  const [form] = Form.useForm<FiscalYearFormValues>();
  const createMutation = useCreateFiscalYear();
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setFormError(null);
    }
  }, [open, form]);

  const handleFinish = async (values: FiscalYearFormValues) => {
    setFormError(null);

    try {
      const saved = await createMutation.mutateAsync({
        name: values.name.trim(),
        start_date: values.start_date.format('YYYY-MM-DD'),
        end_date: values.end_date.format('YYYY-MM-DD'),
      });
      onSaved(saved);
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);
      const rawFields = parseApiFieldErrors(error);
      const fieldUpdates: { name: FormFieldName; errors: string[] }[] = [];
      const unmappedMessages: string[] = [];

      for (const [key, messages] of Object.entries(rawFields)) {
        if (DIRECT_FIELD_NAMES.has(key as FormFieldName)) {
          fieldUpdates.push({
            name: key as FormFieldName,
            errors: messages,
          });
        } else {
          unmappedMessages.push(...messages);
        }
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
      title="New fiscal year"
      placement="right"
      width={520}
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
            Save fiscal year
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

      <Form<FiscalYearFormValues>
        form={form}
        layout="vertical"
        onFinish={(values) => {
          void handleFinish(values);
        }}
      >
        <Form.Item
          name="name"
          label="Name"
          extra="Monthly periods are created automatically."
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Fiscal year name is required',
            },
          ]}
        >
          <Input placeholder="e.g. FY 2026-27" />
        </Form.Item>

        <Form.Item
          name="start_date"
          label="Start date"
          rules={[{ required: true, message: 'Start date is required' }]}
        >
          <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="end_date"
          label="End date"
          dependencies={['start_date']}
          rules={[
            { required: true, message: 'End date is required' },
            ({ getFieldValue }) => ({
              validator(_, value: Dayjs | undefined) {
                const startDate = getFieldValue('start_date') as
                  | Dayjs
                  | undefined;
                if (!value || !startDate) {
                  return Promise.resolve();
                }
                if (!value.isAfter(startDate, 'day')) {
                  return Promise.reject(
                    new Error('End date must be after start date'),
                  );
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          <DatePicker format="DD-MMM-YYYY" style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
