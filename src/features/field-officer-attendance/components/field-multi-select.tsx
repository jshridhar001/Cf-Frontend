import { SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { cn } from '@/lib/utils';

export type FieldMultiSelectOption = {
  id: string;
  label: string;
  description?: string;
};

interface FieldMultiSelectProps {
  options: FieldMultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  isInvalid?: boolean;
  emptyMessage?: string;
}

export function FieldMultiSelect({
  options,
  value,
  onChange,
  disabled = false,
  isInvalid = false,
  emptyMessage = 'No fields available.',
}: FieldMultiSelectProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return options;
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.description?.toLowerCase().includes(query),
    );
  }, [options, search]);

  const selectedCount = value.length;

  const toggle = (id: string) => {
    if (disabled) return;
    if (value.includes(id)) {
      onChange(value.filter((item) => item !== id));
      return;
    }
    onChange([...value, id]);
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border bg-background',
        isInvalid && 'border-destructive ring-3 ring-destructive/20',
      )}
    >
      <div className="border-b p-3">
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search fields…"
            disabled={disabled}
            aria-label="Search fields"
          />
        </InputGroup>
        <p className="mt-2 text-xs text-muted-foreground">
          {selectedCount === 0
            ? 'Optional — leave empty if no fields were visited'
            : `${selectedCount} field${selectedCount === 1 ? '' : 's'} selected`}
        </p>
      </div>

      <div className="max-h-56 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {filtered.map((option) => {
              const checked = value.includes(option.id);
              const checkboxId = `attendance-field-${option.id}`;
              return (
                <li key={option.id}>
                  <div
                    className={cn(
                      'flex min-h-11 items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/70',
                      checked && 'bg-primary/5',
                      disabled && 'opacity-60',
                    )}
                  >
                    <Checkbox
                      id={checkboxId}
                      checked={checked}
                      disabled={disabled}
                      onCheckedChange={() => toggle(option.id)}
                      className="mt-0.5"
                    />
                    <label htmlFor={checkboxId} className="min-w-0 flex-1 cursor-pointer">
                      <span className="block text-sm font-medium leading-snug">{option.label}</span>
                      {option.description ? (
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      ) : null}
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
