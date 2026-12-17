import { useEffect, useState } from 'react';
import { ReloadOutlined, SaveOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  Select,
  Skeleton,
  Switch,
  message,
  theme,
} from 'antd';
import {
  useSystemOptions,
  useUpdateSystemOptions,
  type DonationRuleFrequency,
} from '../../api/donations';
import { parseApiError } from '../../api/errors';
import { applyFormApiErrors, PERCENT_100_PATTERN } from './formErrors';

interface DonationRuleFormValues {
  enabled: boolean;
  percent_of_net_profit: string;
  frequency: DonationRuleFrequency;
}

const FREQUENCY_OPTIONS: { label: string; value: DonationRuleFrequency }[] = [
  { label: 'Annual', value: 'annual' },
  { label: 'Monthly', value: 'monthly' },
];

const FORM_FIELDS = ['enabled', 'percent_of_net_profit', 'frequency'] as const;

export function DonationRuleTab() {
  const { token } = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [form] = Form.useForm<DonationRuleFormValues>();

  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const optionsQuery = useSystemOptions();
  const updateMutation = useUpdateSystemOptions();

  useEffect(() => {
    if (!optionsQuery.data) {
      return;
    }
    const rule = optionsQuery.data.donation_rule;
    form.resetFields();
    form.setFieldsValue({
      enabled: rule.enabled,
      percent_of_net_profit: rule.percent_of_net_profit,
      frequency: rule.frequency,
    });
    setStaleVersionError(false);
    setFormError(null);
  }, [optionsQuery.data, optionsQuery.dataUpdatedAt, form]);

  const handleFinish = async (values: DonationRuleFormValues) => {
    if (!optionsQuery.data) {
      return;
    }
    setFormError(null);
    setStaleVersionError(false);

    try {
      await updateMutation.mutateAsync({
        ...optionsQuery.data,
        donation_rule: {
          enabled: Boolean(values.enabled),
          percent_of_net_profit: values.percent_of_net_profit.trim(),
          frequency: values.frequency,
        },
        version: optionsQuery.data.version,
      });
      messageApi.success('Donation rule saved');
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
        setStaleVersionError(true);
        return;
      }

      setFormError(
        applyFormApiErrors(form, error, FORM_FIELDS, {
          'donation_rule.enabled': 'enabled',
          'donation_rule.percent_of_net_profit': 'percent_of_net_profit',
          'donation_rule.frequency': 'frequency',
        }),
      );
    }
  };

  if (optionsQuery.isPending) {
    return (
      <Card
        style={{ maxWidth: 520, borderColor: token.colorBorderSecondary }}
      >
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
    );
  }

  if (optionsQuery.isError || !optionsQuery.data) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load donation rule"
        description={parseApiError(optionsQuery.error).message}
        action={
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            loading={optionsQuery.isFetching}
            onClick={() => {
              void optionsQuery.refetch();
            }}
          >
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div>
      {messageContextHolder}

      <Card style={{ maxWidth: 520, borderColor: token.colorBorderSecondary }}>
        {staleVersionError && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            title="This record was changed by someone else. Reload and try again."
            action={
              <Button
                size="small"
                loading={optionsQuery.isFetching}
                onClick={() => {
                  void optionsQuery.refetch();
                }}
              >
                Reload
              </Button>
            }
          />
        )}

        {formError && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            title={formError}
          />
        )}

        <Form<DonationRuleFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) => {
            void handleFinish(values);
          }}
        >
          <Form.Item
            name="enabled"
            label="Enable automatic donation rule"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="percent_of_net_profit"
            label="Percentage of net profit (%)"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Percentage of net profit is required',
              },
              {
                validator: (_, value: string | undefined) => {
                  const trimmed = value?.trim() ?? '';
                  if (!trimmed) {
                    return Promise.resolve();
                  }
                  if (!PERCENT_100_PATTERN.test(trimmed)) {
                    return Promise.reject(
                      new Error(
                        'Enter a valid percentage with up to 2 decimal places (e.g. 2.50)',
                      ),
                    );
                  }
                  const [intPart] = trimmed.split('.');
                  if (
                    intPart.length > 3 ||
                    (intPart.length === 3 && intPart > '100') ||
                    (intPart === '100' &&
                      trimmed.includes('.') &&
                      !/^100\.0+$/.test(trimmed))
                  ) {
                    return Promise.reject(
                      new Error('Percentage cannot exceed 100.00'),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input inputMode="decimal" placeholder="0.00" />
          </Form.Item>

          <Form.Item
            name="frequency"
            label="Frequency"
            rules={[{ required: true, message: 'Frequency is required' }]}
          >
            <Select options={FREQUENCY_OPTIONS} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={updateMutation.isPending}
            >
              Save donation rule
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
