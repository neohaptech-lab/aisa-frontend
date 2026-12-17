import { useEffect, useMemo, useState } from 'react';
import { Select, Spin } from 'antd';
import { useItems } from '../../api/items';
import type { Ref } from '../../api/types';

interface ItemSearchSelectProps {
  id?: string;
  value?: number;
  onChange?: (value: number) => void;
  knownItems?: Record<number, Ref>;
  active?: boolean;
}

export function ItemSearchSelect({
  id,
  value,
  onChange,
  knownItems,
  active = true,
}: ItemSearchSelectProps) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [cachedLabels, setCachedLabels] = useState<Record<number, string>>({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  const itemsQuery = useItems(
    active ? { page: 1, page_size: 50, search: debouncedSearch } : {},
  );

  useEffect(() => {
    if (!itemsQuery.data?.items) {
      return;
    }
    setCachedLabels((prev) => {
      const next = { ...prev };
      for (const item of itemsQuery.data.items) {
        next[item.id] = `${item.code} - ${item.name}`;
      }
      return next;
    });
  }, [itemsQuery.data]);

  const options = useMemo(() => {
    const list = itemsQuery.data?.items ?? [];
    const mapped = list.map((item) => ({
      value: item.id,
      label: `${item.code} - ${item.name}`,
    }));

    if (value !== undefined && !mapped.some((opt) => opt.value === value)) {
      const known = knownItems?.[value];
      const fallbackLabel =
        cachedLabels[value] ??
        (known ? `${known.code} - ${known.name}` : undefined);
      if (fallbackLabel) {
        mapped.unshift({
          value,
          label: fallbackLabel,
        });
      }
    }

    return mapped;
  }, [itemsQuery.data?.items, value, cachedLabels, knownItems]);

  return (
    <Select
      id={id}
      value={value}
      onChange={onChange}
      showSearch
      filterOption={false}
      placeholder="Search and select item"
      onSearch={setSearchInput}
      loading={itemsQuery.isFetching}
      options={options}
      notFoundContent={
        itemsQuery.isFetching ? <Spin size="small" /> : 'No items found'
      }
    />
  );
}
