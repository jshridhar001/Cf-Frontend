import { useMemo } from 'react';
import { SearchableOptionCombobox } from '@/components/searchable-option-combobox';
import { useMe } from '@/features/auth/api/use-me';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { useMonitorRoster } from '@/features/field-officer-monitor/api/use-roster';

export function useIsHeadOffice() {
  const { data: me } = useMe();
  return canAccessAdminRoutes(me?.user.role);
}

/** Field officers from the monitor roster. Head office only (the roster endpoint is gated). */
export function OfficerCombobox({
  id,
  value,
  onValueChange,
  onBlur,
  isInvalid,
  current,
  disabled,
}: {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  isInvalid?: boolean;
  /** Keeps the currently assigned officer selectable even if they are not on the roster. */
  current?: { id: string; name: string } | null;
  disabled?: boolean;
}) {
  const roster = useMonitorRoster();
  const options = useMemo(() => {
    const officers = (roster.data ?? [])
      .filter((officer) => !officer.banned)
      .map((officer) => ({ id: officer.id, label: `${officer.name} (${officer.email})` }));
    if (current && !officers.some((officer) => officer.id === current.id)) {
      officers.unshift({ id: current.id, label: current.name });
    }
    return officers;
  }, [roster.data, current]);

  return (
    <SearchableOptionCombobox
      id={id}
      name={id}
      value={value}
      onValueChange={onValueChange}
      onBlur={onBlur ?? (() => {})}
      isInvalid={isInvalid ?? false}
      placeholder={roster.isPending ? 'Loading officers…' : 'Select field officer'}
      emptyMessage={roster.isError ? 'Could not load officers' : 'No field officers found'}
      disabled={disabled || roster.isPending}
      options={options}
    />
  );
}
