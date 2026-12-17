import { useEffect, useMemo, useState } from 'react';
import { Select, Spin } from 'antd';
import { useParties } from '../../api/parties';

interface Props {
  id?: string;
  value?: number;
  onChange?: (value: number) => void;
  active?: boolean;
}

export function CustomerSelect({ id, value, onChange, active = true }: Props) {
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
          is_customer: true,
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
      showSearch
      filterOption={false}
      placeholder="Search and select customer"
      onSearch={setSearchInput}
      loading={query.isFetching}
      options={options}
      notFoundContent={
        query.isFetching ? <Spin size="small" /> : 'No customers found'
      }
    />
  );
}
