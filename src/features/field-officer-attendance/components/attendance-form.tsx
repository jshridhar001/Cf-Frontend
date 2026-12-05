'use client';

import { useForm } from '@tanstack/react-form';
import { useQuery } from '@tanstack/react-query';
import { ClockIcon } from 'lucide-react';
import { useMemo } from 'react';
import * as z from 'zod';

import { SearchableOptionCombobox } from '@/components/searchable-option-combobox';
import { Button } from '@/components/ui/button';
import {
  DatePickerInput,
  formatDateOnlyString,
  parseDateOnlyString,
} from '@/components/ui/date-picker';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Textarea } from '@/components/ui/textarea';
import { usersQueryOptions } from '@/features/access-control/api/use-users';
import { useMe } from '@/features/auth/api/use-me';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { useCreateAttendance } from '@/features/field-officer-attendance/api/use-create-attendance';
import { useUpdateAttendance } from '@/features/field-officer-attendance/api/use-update-attendance';
import { FieldMultiSelect } from '@/features/field-officer-attendance/components/field-multi-select';
import {
  combineDateAndTimeToIso,
  toDateInputValue,
  toTimeInputValue,
} from '@/features/field-officer-attendance/lib/format-attendance';
import type { FieldOfficerAttendance } from '@/features/field-officer-attendance/types';
import { useFieldMaster } from '@/features/field-operations/fields/api/use-field-master';

const formSchema = z
  .object({
    officerId: z.string().optional(),
    attendanceDate: z.string().min(1, 'Date is required.'),
    startTime: z.string().min(1, 'Start time is required.'),
    endTime: z.string().min(1, 'End time is required.'),
    remarks: z.string().max(2000, 'Remarks must be at most 2000 characters.'),
    fieldIds: z.array(z.string()).min(1, 'Select at least one field.'),
  })
  .superRefine((value, ctx) => {
    if (value.startTime && value.endTime && value.endTime < value.startTime) {
      ctx.addIssue({
        code: 'custom',
        message: 'End time cannot be before the start time.',
        path: ['endTime'],
      });
    }
  });

type AttendanceFormValues = z.infer<typeof formSchema>;

interface AttendanceFormProps {
  mode: 'create' | 'edit';
  attendance?: FieldOfficerAttendance | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

function defaultValues(attendance?: FieldOfficerAttendance | null): AttendanceFormValues {
  if (attendance) {
    return {
      officerId: attendance.officer.id,
      attendanceDate: attendance.attendanceDate,
      startTime: toTimeInputValue(attendance.startTime),
      endTime: toTimeInputValue(attendance.endTime),
      remarks: attendance.remarks ?? '',
      fieldIds: attendance.fields.map((field) => field.id),
    };
  }

  const now = new Date();
  const end = new Date(now);
  end.setHours(end.getHours() + 8);

  return {
    officerId: '',
    attendanceDate: toDateInputValue(now),
    startTime: toTimeInputValue(now),
    endTime: toTimeInputValue(end),
    remarks: '',
    fieldIds: [],
  };
}

export function AttendanceForm({ mode, attendance, onSuccess, onCancel }: AttendanceFormProps) {
  const { data: me } = useMe();
  const isAdmin = canAccessAdminRoutes(me?.user.role);
  const currentUserId = me?.user.id ?? '';
  const { mutateAsync: createAttendance, isPending: isCreating } = useCreateAttendance();
  const { mutateAsync: updateAttendance, isPending: isUpdating } = useUpdateAttendance();
  const isPending = isCreating || isUpdating;

  const { data: users } = useQuery({
    ...usersQueryOptions(),
    enabled: isAdmin && mode === 'create',
  });
  const { data: fields } = useFieldMaster();

  const officerOptions = useMemo(
    () =>
      (users ?? [])
        .filter((user) => user.role === 'FIELD_OFFICER')
        .map((user) => ({ id: user.id, label: user.name || user.email })),
    [users],
  );

  const form = useForm({
    defaultValues: defaultValues(attendance),
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const payload = {
        attendanceDate: value.attendanceDate,
        startTime: combineDateAndTimeToIso(value.attendanceDate, value.startTime),
        endTime: combineDateAndTimeToIso(value.attendanceDate, value.endTime),
        remarks: value.remarks.trim() ? value.remarks.trim() : null,
        fieldIds: value.fieldIds,
      };

      if (mode === 'create') {
        await createAttendance({
          ...payload,
          ...(isAdmin ? { officerId: value.officerId || currentUserId || undefined } : {}),
        });
      } else if (attendance) {
        await updateAttendance({ id: attendance.id, input: payload });
      }

      form.reset();
      onSuccess?.();
    },
  });

  return (
    <form
      id={mode === 'create' ? 'create-attendance-form' : 'edit-attendance-form'}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
      className="flex flex-col gap-1"
    >
      <FieldGroup>
        {isAdmin && mode === 'create' ? (
          <form.Field name="officerId">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Field officer</FieldLabel>
                  <SearchableOptionCombobox
                    id={field.name}
                    name={field.name}
                    value={field.state.value || currentUserId}
                    onValueChange={(next) => field.handleChange(next)}
                    onBlur={field.handleBlur}
                    isInvalid={isInvalid}
                    placeholder="Select officer"
                    emptyMessage="No field officers found."
                    options={officerOptions}
                    disabled={isPending}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        ) : null}

        <form.Field name="attendanceDate">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <DatePickerInput
                  id={field.name}
                  label="Date"
                  placeholder="Select date"
                  value={parseDateOnlyString(field.state.value)}
                  onChange={(date) => field.handleChange(date ? formatDateOnlyString(date) : '')}
                  onBlur={field.handleBlur}
                  disabled={isPending}
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="startTime">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Start time</FieldLabel>
                  <InputGroup className="h-11 min-h-11">
                    <InputGroupAddon>
                      <ClockIcon />
                    </InputGroupAddon>
                    <InputGroupInput
                      id={field.name}
                      name={field.name}
                      type="time"
                      step={60}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      aria-invalid={isInvalid}
                      disabled={isPending}
                      className="min-h-11 bg-transparent"
                    />
                  </InputGroup>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="endTime">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>End time</FieldLabel>
                  <InputGroup className="h-11 min-h-11">
                    <InputGroupAddon>
                      <ClockIcon />
                    </InputGroupAddon>
                    <InputGroupInput
                      id={field.name}
                      name={field.name}
                      type="time"
                      step={60}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      aria-invalid={isInvalid}
                      disabled={isPending}
                      className="min-h-11 bg-transparent"
                    />
                  </InputGroup>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </div>

        <form.Subscribe selector={(state) => state.values.officerId}>
          {(selectedOfficerId) => (
            <form.Field name="fieldIds">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                const officerScope =
                  isAdmin && mode === 'create'
                    ? selectedOfficerId || currentUserId
                    : attendance?.officer.id || currentUserId;

                const options = (fields ?? [])
                  .filter(
                    (item) =>
                      !officerScope ||
                      item.assignedOfficer.id === officerScope ||
                      field.state.value.includes(item.id),
                  )
                  .map((item) => ({
                    id: item.id,
                    label: item.name,
                    description: `${item.farmer.name} · ${item.acres} acres`,
                  }));

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel>Fields visited</FieldLabel>
                    <FieldMultiSelect
                      options={options}
                      value={field.state.value}
                      onChange={(next) => field.handleChange(next)}
                      disabled={isPending}
                      isInvalid={isInvalid}
                      emptyMessage="No fields found for this officer."
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>
          )}
        </form.Subscribe>

        <form.Field name="remarks">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Remarks</FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  disabled={isPending}
                  placeholder="Optional notes about the day…"
                  rows={3}
                  className="min-h-24 resize-none"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={isPending}
          onClick={() => {
            form.reset();
            onCancel?.();
          }}
        >
          Cancel
        </Button>
        <form.Subscribe selector={(state) => state.canSubmit}>
          {(canSubmit) => (
            <Button type="submit" className="min-h-11" disabled={!canSubmit || isPending}>
              {isPending
                ? mode === 'create'
                  ? 'Saving…'
                  : 'Updating…'
                : mode === 'create'
                  ? 'Log attendance'
                  : 'Save changes'}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
}
