import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Select, Spin } from 'antd';
import { useAccounts, type Account } from '../../api/accounts';

interface Props {
  id?: string;
  value?: number;
  onChange?: (value: number | undefined) => void;
  onSelectAccount?: (account: Account | undefined) => void;
  allowClear?: boolean;
  placeholder?: string;
  style?: CSSProperties;
}

export function PostableAccountSelect({
  id,
  value,
  onChange,
  onSelectAccount,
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

  const query = useAccounts({
    page: 1,
    page_size: 50,
    search: debouncedSearch,
    is_postable: true,
    is_active: true,
  });

  const accountsById = useMemo(() => {
    const map = new Map<number, Account>();
    for (const acc of query.data?.items ?? []) {
      map.set(acc.id, acc);
    }
    return map;
  }, [query.data?.items]);

  const options = useMemo(
    () =>
      (query.data?.items ?? []).map((account) => ({
        value: account.id,
        label: `${account.code} - ${account.name}`,
      })),
    [query.data?.items],
  );

  return (
    <Select
      id={id}
      value={value}
      onChange={(nextValue) => {
        onChange?.(nextValue);
        onSelectAccount?.(
          nextValue !== undefined ? accountsById.get(nextValue) : undefined,
        );
      }}
      allowClear={allowClear}
      showSearch
      filterOption={false}
      placeholder={placeholder}
      onSearch={setSearchInput}
      onClear={() => {
        setSearchInput('');
        onSelectAccount?.(undefined);
      }}
      loading={query.isFetching}
      options={options}
      style={style}
      notFoundContent={
        query.isFetching ? <Spin size="small" /> : 'No accounts found'
      }
    />
  );
}
