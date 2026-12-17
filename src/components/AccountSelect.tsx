import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Select, Space, Spin, Tag } from 'antd';
import {
  useAccounts,
  type AccountNature,
  type AccountType,
} from '../api/accounts';

export function NatureTag({ nature }: { nature: AccountNature | null }) {
  if (!nature) {
    return null;
  }
  return nature === 'direct' ? (
    <Tag color="processing" style={{ margin: 0 }}>
      Direct
    </Tag>
  ) : (
    <Tag color="default" style={{ margin: 0 }}>
      Indirect
    </Tag>
  );
}

interface Props {
  id?: string;
  value?: number;
  onChange?: (value: number | undefined) => void;
  accountType: Extract<AccountType, 'expense' | 'income'>;
  active?: boolean;
  allowClear?: boolean;
  placeholder?: string;
  style?: CSSProperties;
}

export function AccountSelect({
  id,
  value,
  onChange,
  accountType,
  active = true,
  allowClear = false,
  placeholder = 'Search and select account',
  style,
}: Props) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  const query = useAccounts(
    {
      page: 1,
      page_size: 50,
      search: debouncedSearch,
      account_type: accountType,
      is_postable: true,
      is_active: true,
    },
    active,
  );

  const options = useMemo(
    () =>
      (query.data?.items ?? []).map((account) => ({
        value: account.id,
        label: (
          <Space size={8}>
            <span>{`${account.code} - ${account.name}`}</span>
            <NatureTag nature={account.nature} />
          </Space>
        ),
      })),
    [query.data?.items],
  );

  return (
    <Select
      id={id}
      value={value}
      onChange={onChange}
      allowClear={allowClear}
      showSearch
      filterOption={false}
      placeholder={placeholder}
      onSearch={setSearchInput}
      onClear={() => setSearchInput('')}
      loading={query.isFetching}
      options={options}
      style={style}
      notFoundContent={
        query.isFetching ? <Spin size="small" /> : 'No accounts found'
      }
    />
  );
}
