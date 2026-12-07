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
import {
  DEFAULT_DATE_BASIS_OPTIONS,
  isReportDateRangeInvalid,
  type ReportDateBasis,
  type ReportDateBasisOption,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';

type ReportDateRangeFilterProps = {
  value: ReportDateRangeFilter;
  onChange: (next: ReportDateRangeFilter) => void;
  basisOptions?: ReadonlyArray<ReportDateBasisOption>;
  /** When false, hide the date-basis select (single-basis reports such as fields). */
  showBasisSelect?: boolean;
  showClear?: boolean;
  idPrefix?: string;
};

export function ReportDateRangeFilter({
  value,
  onChange,
  basisOptions = DEFAULT_DATE_BASIS_OPTIONS,
  showBasisSelect = basisOptions.length > 1,
  showClear = true,
  idPrefix = 'report-date',
}: ReportDateRangeFilterProps) {
  const rangeInvalid = isReportDateRangeInvalid(value);
  const hasRange = Boolean(value.startDate || value.endDate);

  return (
    <div className="flex flex-col gap-3">
      <div
        className={
          showBasisSelect
            ? 'grid grid-cols-1 gap-3 sm:grid-cols-3'
            : 'grid grid-cols-1 gap-3 sm:grid-cols-2'
        }
      >
        <DatePickerInput
          id={`${idPrefix}-start`}
          label="From"
          placeholder="Any"
          value={value.startDate ? parseDateOnlyString(value.startDate) : undefined}
          onChange={(date) =>
            onChange({
              ...value,
              startDate: date ? formatDateOnlyString(date) : undefined,
            })
          }
        />
        <DatePickerInput
          id={`${idPrefix}-end`}
          label="To"
          placeholder="Any"
          aria-invalid={rangeInvalid}
          value={value.endDate ? parseDateOnlyString(value.endDate) : undefined}
          onChange={(date) =>
            onChange({
              ...value,
              endDate: date ? formatDateOnlyString(date) : undefined,
            })
          }
        />
        {showBasisSelect ? (
          <div className="flex w-full flex-col gap-2">
            <FieldLabel htmlFor={`${idPrefix}-basis`}>Dates apply to</FieldLabel>
            <Select
              value={value.dateBasis}
              onValueChange={(next) =>
                onChange({ ...value, dateBasis: next as ReportDateBasis })
              }
            >
              <SelectTrigger id={`${idPrefix}-basis`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {basisOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      {showClear && hasRange ? (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11 sm:min-h-8"
            onClick={() =>
              onChange({
                dateBasis: value.dateBasis,
                startDate: undefined,
                endDate: undefined,
              })
            }
          >
            <FilterXIcon data-icon="inline-start" />
            Clear dates
          </Button>
        </div>
      ) : null}

      {rangeInvalid ? (
        <p role="alert" className="text-sm text-destructive">
          End date cannot be before start date.
        </p>
      ) : null}
    </div>
  );
}
