import { useEffect, useMemo, useState } from 'react';
import { Select, Spin } from 'antd';
import { useParties } from '../api/parties';

interface Props {
  id?: string;
  value?: number;
  onChange?: (value: number | undefined) => void;
  loanPartyOnly?: boolean;
  supplierOnly?: boolean;
  customerOnly?: boolean;
  allowClear?: boolean;
  active?: boolean;
  placeholder?: string;
}

export function PartySelect({
  id,
  value,
  onChange,
  loanPartyOnly = false,
  supplierOnly = false,
  customerOnly = false,
  allowClear = false,
  active = true,
  placeholder = 'Search and select party',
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

  const query = useParties(
    active
      ? {
          page: 1,
          page_size: 50,
          search: debouncedSearch,
          ...(loanPartyOnly ? { is_loan_party: true } : {}),
          ...(supplierOnly ? { is_supplier: true } : {}),
          ...(customerOnly ? { is_customer: true } : {}),
          is_active: true,
        }
      : {},
  );

  const options = useMemo(
    () =>
      (query.data?.items ?? []).map((party) => ({
        value: party.id,
        label: `${party.code} - ${party.name}`,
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
      loading={query.isFetching}
      options={options}
      notFoundContent={
        query.isFetching ? <Spin size="small" /> : 'No parties found'
      }
    />
  );
}
