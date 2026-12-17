import { useEffect, useMemo, useState } from 'react';
import { Select, Spin } from 'antd';
import { useAccounts } from '../../api/accounts';
import type { Ref } from '../../api/types';

interface PostableAccountSelectProps {
  id?: string;
  value?: number | null;
  onChange?: (value: number | null) => void;
  initialRef?: Ref | null;
}

function formatAccountLabel(code: string, name: string, id: number): string {
  if (code && name) {
    return `${code} - ${name}`;
  }
  if (name) {
    return name;
  }
  if (code) {
    return code;
  }
  return `Account #${id}`;
}

export function PostableAccountSelect({
  id,
  value,
  onChange,
  initialRef,
}: PostableAccountSelectProps) {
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

  const options = useMemo(() => {
    const items = query.data?.items ?? [];
    const list = items.map((account) => ({
      value: account.id,
      label: formatAccountLabel(account.code, account.name, account.id),
    }));

    if (
      initialRef &&
      !list.some((option) => option.value === initialRef.id) &&
      !debouncedSearch.trim()
    ) {
      list.unshift({
        value: initialRef.id,
        label: formatAccountLabel(
          initialRef.code,
          initialRef.name,
          initialRef.id,
        ),
      });
    }

    return list;
  }, [query.data?.items, initialRef, debouncedSearch]);

  return (
    <Select<number>
      id={id}
      value={value ?? undefined}
      onChange={(next) => onChange?.(next ?? null)}
      allowClear
      showSearch
      filterOption={false}
      placeholder="Search and select account"
      onSearch={setSearchInput}
      onClear={() => setSearchInput('')}
      loading={query.isFetching}
      options={options}
      notFoundContent={
        query.isFetching ? <Spin size="small" /> : 'No accounts found'
      }
    />
  );
}
