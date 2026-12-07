import { FilterXIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DatePickerInput,
  formatDateOnlyString,
  parseDateOnlyString,
} from '@/components/ui/date-picker';
import { FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUsers } from '@/features/access-control/api/use-users';
import {
  DATE_BASIS_OPTIONS,
  isRangeInvalid,
  type ResolvedDailyReportFilters,
} from '@/features/field-officer-monitor/daily-report/lib/format-daily-report';
import type { DailyReportDateBasis } from '@/features/field-officer-monitor/daily-report/types';

const ALL_OFFICERS = 'all';

interface DailyReportFiltersProps {
  filters: ResolvedDailyReportFilters;
  onChange: (next: ResolvedDailyReportFilters) => void;
  onClear: () => void;
  /** When set, hide the officer picker (officer is fixed by the parent). */
  hideOfficerSelect?: boolean;
}

export function DailyReportFilters({
  filters,
  onChange,
  onClear,
  hideOfficerSelect = false,
}: DailyReportFiltersProps) {
  const { data: users } = useUsers();
  const officers = (users ?? []).filter((user) => user.role === 'FIELD_OFFICER');
  const rangeInvalid = isRangeInvalid(filters);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div
        className={
          hideOfficerSelect
            ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3'
            : 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4'
        }
      >
        <DatePickerInput
          id="daily-report-start"
          label="Start date"
          placeholder="Any"
          value={filters.startDate ? parseDateOnlyString(filters.startDate) : undefined}
          onChange={(date) =>
            onChange({ ...filters, startDate: date ? formatDateOnlyString(date) : undefined })
          }
        />
        <DatePickerInput
          id="daily-report-end"
          label="End date"
          placeholder="Any"
          aria-invalid={rangeInvalid}
          value={filters.endDate ? parseDateOnlyString(filters.endDate) : undefined}
          onChange={(date) =>
            onChange({ ...filters, endDate: date ? formatDateOnlyString(date) : undefined })
          }
        />
        <div className="flex w-full flex-col gap-2">
          <FieldLabel htmlFor="daily-report-basis">Dates apply to</FieldLabel>
          <Select
            value={filters.dateBasis}
            onValueChange={(value) =>
              onChange({ ...filters, dateBasis: value as DailyReportDateBasis })
            }
          >
            <SelectTrigger id="daily-report-basis" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DATE_BASIS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {hideOfficerSelect ? null : (
          <div className="flex w-full flex-col gap-2">
            <FieldLabel htmlFor="daily-report-officer">Officer</FieldLabel>
            <Select
              value={filters.officerId ?? ALL_OFFICERS}
              onValueChange={(value) =>
                onChange({ ...filters, officerId: value === ALL_OFFICERS ? undefined : value })
              }
            >
              <SelectTrigger id="daily-report-officer" className="w-full">
                <SelectValue placeholder="All officers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_OFFICERS}>All officers</SelectItem>
                {officers.map((officer) => (
                  <SelectItem key={officer.id} value={officer.id}>
                    {officer.name}
                  </SelectItem>
                ))}
                {filters.officerId &&
                !officers.some((officer) => officer.id === filters.officerId) ? (
                  <SelectItem value={filters.officerId}>Selected officer</SelectItem>
                ) : null}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div>
        <Button type="button" variant="outline" className="min-h-11 sm:min-h-0" onClick={onClear}>
          <FilterXIcon data-icon="inline-start" />
          Clear filters
        </Button>
      </div>

      {rangeInvalid ? (
        <p role="alert" className="text-sm text-destructive">
          End date cannot be before start date.
        </p>
      ) : null}
    </div>
  );
}
