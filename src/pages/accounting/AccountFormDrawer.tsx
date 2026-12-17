import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  Drawer,
  Form,
  Input,
  Select,
  Spin,
  Tag,
} from 'antd';
import {
  ACCOUNT_TYPE_LABELS,
  flattenAccountTree,
  useAccount,
  useAccountTree,
  useCreateAccount,
  useUpdateAccount,
  type Account,
  type AccountInput,
  type AccountNature,
  type AccountTreeNode,
} from '../../api/accounts';
import { parseApiError } from '../../api/errors';
import { ACCOUNT_CODE_PATTERN, applyFormApiErrors } from './formErrors';

interface AccountFormValues {
  level: 'group' | 'ledger';
  parent_id?: number;
  code: string;
  name: string;
  nature?: AccountNature;
  party_sub_ledger: boolean;
}

interface AccountFormDrawerProps {
  open: boolean;
  accountId: number | null;
  onClose: () => void;
  onSaved: (account: Account) => void;
}

const LEVEL_OPTIONS: { label: string; value: 'group' | 'ledger' }[] = [
  { label: 'Ledger account', value: 'ledger' },
  { label: 'Account group', value: 'group' },
];

const NATURE_OPTIONS: { label: string; value: AccountNature }[] = [
  { label: 'Direct', value: 'direct' },
  { label: 'Indirect', value: 'indirect' },
];

const FORM_FIELDS = [
  'level',
  'parent_id',
  'code',
  'name',
  'nature',
  'party_sub_ledger',
] as const;

function collectDescendantIds(
  nodes: AccountTreeNode[],
  targetId: number,
): Set<number> {
  const excluded = new Set<number>([targetId]);

  const addSubtree = (node: AccountTreeNode) => {
    excluded.add(node.id);
    if (node.children) {
      for (const child of node.children) {
        addSubtree(child);
      }
    }
  };

  const findAndCollect = (list: AccountTreeNode[]) => {
    for (const node of list) {
      if (node.id === targetId) {
        addSubtree(node);
        return;
      }
      if (node.children) {
        findAndCollect(node.children);
      }
    }
  };

  findAndCollect(nodes);
  return excluded;
}

export function AccountFormDrawer({
  open,
  accountId,
  onClose,
  onSaved,
}: AccountFormDrawerProps) {
  const [form] = Form.useForm<AccountFormValues>();
  const isEdit = accountId !== null;

  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [staleVersionError, setStaleVersionError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const accountQuery = useAccount(accountId, open);
  const treeQuery = useAccountTree({}, open);
  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();

  const watchedLevel = Form.useWatch('level', form) ?? 'ledger';
  const watchedParentId = Form.useWatch('parent_id', form);

  const allAccounts = useMemo(
    () => flattenAccountTree(treeQuery.data ?? []),
    [treeQuery.data],
  );

  const accountById = useMemo(() => {
    const map = new Map<number, Account>();
    for (const acc of allAccounts) {
      map.set(acc.id, acc);
    }
    return map;
  }, [allAccounts]);

  const excludedIds = useMemo(() => {
    if (!isEdit || accountId === null || !treeQuery.data) {
      return new Set<number>();
    }
    return collectDescendantIds(treeQuery.data, accountId);
  }, [isEdit, accountId, treeQuery.data]);

  const parentOptions = useMemo(() => {
    const currentParentId = accountQuery.data?.parent_id ?? null;
    return allAccounts
      .filter((acc) => {
        if (excludedIds.has(acc.id)) {
          return false;
        }
        if (currentParentId !== null && acc.id === currentParentId) {
          return true;
        }
        if (!acc.is_active) {
          return false;
        }
        if (watchedLevel === 'ledger') {
          return acc.level === 'group' || acc.level === 'type';
        }
        return acc.level === 'type' || acc.level === 'group';
      })
      .sort((a, b) => {
        if (watchedLevel === 'ledger' && a.level !== b.level) {
          return a.level === 'group' ? -1 : 1;
        }
        return a.code.localeCompare(b.code);
      })
      .map((acc) => ({
        value: acc.id,
        label: `${acc.code} - ${acc.name} (${ACCOUNT_TYPE_LABELS[acc.account_type]})`,
      }));
  }, [allAccounts, excludedIds, watchedLevel, accountQuery.data?.parent_id]);

  const selectedParent =
    watchedParentId !== undefined ? accountById.get(watchedParentId) : undefined;
  const derivedAccountType =
    selectedParent?.account_type ?? accountQuery.data?.account_type;
  const supportsNature =
    derivedAccountType === 'income' || derivedAccountType === 'expense';

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isInitialEditLoading = isEdit && accountQuery.isPending;
  const isEditLoadError = isEdit && accountQuery.isError;

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
      return;
    }

    if (!isEdit) {
      form.resetFields();
      form.setFieldsValue({
        level: 'ledger',
        parent_id: undefined,
        code: '',
        name: '',
        nature: undefined,
        party_sub_ledger: false,
      });
      setLoadedVersion(null);
      setStaleVersionError(false);
      setFormError(null);
    }
  }, [open, isEdit, form]);

  useEffect(() => {
    if (!open || !isEdit || !accountQuery.data) {
      return;
    }

    const acc = accountQuery.data;
    form.resetFields();
    form.setFieldsValue({
      level: acc.level === 'group' ? 'group' : 'ledger',
      parent_id: acc.parent_id ?? undefined,
      code: acc.code,
      name: acc.name,
      nature: acc.nature ?? undefined,
      party_sub_ledger: acc.party_sub_ledger,
    });
    setLoadedVersion(acc.version);
    setStaleVersionError(false);
    setFormError(null);
  }, [open, isEdit, accountQuery.data, accountQuery.dataUpdatedAt, form]);

  const handleReloadStaleRecord = () => {
    void accountQuery.refetch();
  };

  const handleFinish = async (values: AccountFormValues) => {
    setFormError(null);
    setStaleVersionError(false);

    const parent =
      values.parent_id !== undefined
        ? accountById.get(values.parent_id)
        : undefined;
    const accountType = parent?.account_type ?? accountQuery.data?.account_type;

    if (!values.parent_id || !accountType) {
      form.setFields([
        { name: 'parent_id', errors: ['Select a parent group'] },
      ]);
      return;
    }

    const allowNature =
      accountType === 'income' || accountType === 'expense';

    const payload: AccountInput = {
      code: values.code.trim(),
      name: values.name.trim(),
      level: values.level,
      account_type: accountType,
      parent_id: values.parent_id,
      nature: allowNature ? (values.nature ?? null) : null,
      party_sub_ledger:
        values.level === 'ledger' ? Boolean(values.party_sub_ledger) : false,
    };

    try {
      const saved =
        isEdit && accountId !== null
          ? await updateMutation.mutateAsync({
              id: accountId,
              data: {
                ...payload,
                version: loadedVersion ?? 0,
              },
            })
          : await createMutation.mutateAsync(payload);

      onSaved(saved);
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409 && parsed.code === 'STALE_VERSION') {
        setStaleVersionError(true);
        return;
      }

      setFormError(
        applyFormApiErrors(form, error, FORM_FIELDS, {
          account_type: 'parent_id',
        }),
      );
    }
  };

  return (
    <Drawer
      title={isEdit ? 'Edit account' : 'New account'}
      placement="right"
      width={520}
      open={open}
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={isSubmitting}
            disabled={isInitialEditLoading || isEditLoadError}
            onClick={() => form.submit()}
          >
            Save account
          </Button>
        </div>
      }
    >
      {isInitialEditLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            paddingTop: 32,
            paddingBottom: 32,
          }}
        >
          <Spin />
        </div>
      ) : isEditLoadError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load account"
          description={parseApiError(accountQuery.error).message}
          action={
            <Button
              size="small"
              loading={accountQuery.isFetching}
              onClick={handleReloadStaleRecord}
            >
              Retry
            </Button>
          }
        />
      ) : (
        <Spin spinning={isEdit && accountQuery.isFetching}>
          {staleVersionError && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
              title="This record was changed by someone else. Reload and try again."
              action={
                <Button
                  size="small"
                  loading={accountQuery.isFetching}
                  onClick={handleReloadStaleRecord}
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

          <Form<AccountFormValues>
            form={form}
            layout="vertical"
            onFinish={(values) => {
              void handleFinish(values);
            }}
          >
            <Form.Item
              name="level"
              label="Account level"
              rules={[{ required: true, message: 'Account level is required' }]}
            >
              <Select options={LEVEL_OPTIONS} />
            </Form.Item>

            <Form.Item
              name="parent_id"
              label={watchedLevel === 'group' ? 'Parent account' : 'Group'}
              rules={[
                {
                  required: true,
                  message:
                    watchedLevel === 'group'
                      ? 'Parent account is required'
                      : 'Group is required',
                },
              ]}
              extra={
                derivedAccountType ? (
                  <span>
                    Account type:{' '}
                    <Tag style={{ margin: 0 }}>
                      {ACCOUNT_TYPE_LABELS[derivedAccountType]}
                    </Tag>
                  </span>
                ) : undefined
              }
            >
              <Select
                showSearch
                optionFilterProp="label"
                loading={treeQuery.isPending}
                placeholder={
                  watchedLevel === 'group'
                    ? 'Select parent account'
                    : 'Select account group'
                }
                notFoundContent="No groups found"
                options={parentOptions}
              />
            </Form.Item>

            <Form.Item
              name="code"
              label="Code"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Code is required',
                },
                {
                  validator: (_, value: string | undefined) => {
                    const trimmed = value?.trim() ?? '';
                    if (!trimmed) {
                      return Promise.resolve();
                    }
                    if (!ACCOUNT_CODE_PATTERN.test(trimmed)) {
                      return Promise.reject(
                        new Error(
                          'Start with a letter or digit; only letters, digits, -, . and / are allowed',
                        ),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="name"
              label="Name"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Name is required',
                },
              ]}
            >
              <Input />
            </Form.Item>

            {supportsNature && (
              <Form.Item
                name="nature"
                label="Direct or indirect"
                extra="Leave empty to inherit from the parent group"
              >
                <Select
                  allowClear
                  placeholder="Inherit from parent"
                  options={NATURE_OPTIONS}
                />
              </Form.Item>
            )}

            {watchedLevel === 'ledger' && (
              <Form.Item
                name="party_sub_ledger"
                valuePropName="checked"
                style={{ marginBottom: 0 }}
              >
                <Checkbox>Track party sub-ledger</Checkbox>
              </Form.Item>
            )}
          </Form>
        </Spin>
      )}
    </Drawer>
  );
}
