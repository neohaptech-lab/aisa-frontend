import { Select } from 'antd';
import { useCashAccounts } from '../../api/cash';

interface Props {
  id?: string;
  value?: number;
  onChange?: (value: number) => void;
  /** Account ids to hide, e.g. the other side of a transfer. */
  excludeId?: number;
  placeholder?: string;
}

export function CashAccountSelect({
  id,
  value,
  onChange,
  excludeId,
  placeholder = 'Select account',
}: Props) {
  const { data, isPending } = useCashAccounts();
  const options = (data ?? [])
    .filter((account) => account.id !== excludeId)
    .map((account) => ({
      value: account.id,
      label: account.bank_name
        ? `${account.name} (${account.bank_name})`
        : account.name,
    }));

  return (
    <Select
      id={id}
      value={value}
      onChange={onChange}
      options={options}
      loading={isPending}
      showSearch
      optionFilterProp="label"
      placeholder={placeholder}
      notFoundContent="No accounts found"
    />
  );
}
