'use client';

import { useForm } from '@tanstack/react-form';
import { ClockIcon, MicIcon, MicOffIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { VoiceWaveform } from '@/components/voice-waveform';
import {
  DatePickerInput,
  formatDateOnlyString,
  parseDateOnlyString,
} from '@/components/ui/date-picker';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Textarea } from '@/components/ui/textarea';
import { useMe } from '@/features/auth/api/use-me';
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
import { useSpeechToText } from '@/hooks/use-speech-to-text';
import { translateToEnglish } from '@/lib/translate-to-english';
import { cn } from '@/lib/utils';

const REMARKS_MAX_LENGTH = 2000;
const LOCATION_MAX_LENGTH = 500;

const formSchema = z
  .object({
    attendanceDate: z.string().min(1, 'Date is required.'),
    startTime: z.string().min(1, 'Start time is required.'),
    endTime: z.string().min(1, 'End time is required.'),
    startingLocation: z
      .string()
      .trim()
      .min(1, 'Starting location is required.')
      .max(LOCATION_MAX_LENGTH, `Starting location must be at most ${LOCATION_MAX_LENGTH} characters.`),
    endingLocation: z
      .string()
      .trim()
      .min(1, 'Ending location is required.')
      .max(LOCATION_MAX_LENGTH, `Ending location must be at most ${LOCATION_MAX_LENGTH} characters.`),
    kmsTravelled: z
      .string()
      .trim()
      .min(1, 'Kms travelled is required.')
      .refine((value) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) && parsed >= 0;
      }, 'Enter a valid non-negative number.'),
    remarks: z
      .string()
      .max(REMARKS_MAX_LENGTH, `Remarks must be at most ${REMARKS_MAX_LENGTH} characters.`),
    fieldIds: z.array(z.string()),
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

type AttendanceFormValues = {
  attendanceDate: string;
  startTime: string;
  endTime: string;
  startingLocation: string;
  endingLocation: string;
  kmsTravelled: string;
  remarks: string;
  fieldIds: string[];
};

interface AttendanceFormProps {
  mode: 'create' | 'edit';
  attendance?: FieldOfficerAttendance | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

function defaultValues(attendance?: FieldOfficerAttendance | null): AttendanceFormValues {
  if (attendance) {
    return {
      attendanceDate: attendance.attendanceDate,
      startTime: toTimeInputValue(attendance.startTime),
      endTime: toTimeInputValue(attendance.endTime),
      startingLocation: attendance.startingLocation ?? '',
      endingLocation: attendance.endingLocation ?? '',
      kmsTravelled: attendance.kmsTravelled ?? '',
      remarks: attendance.remarks ?? '',
      fieldIds: attendance.fields.map((field) => field.id),
    };
  }

  const now = new Date();
  const end = new Date(now);
  end.setHours(end.getHours() + 8);

  return {
    attendanceDate: toDateInputValue(now),
    startTime: toTimeInputValue(now),
    endTime: toTimeInputValue(end),
    startingLocation: '',
    endingLocation: '',
    kmsTravelled: '',
    remarks: '',
    fieldIds: [],
  };
}

interface RemarksFieldProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  isInvalid: boolean;
  errors: Array<{ message?: string } | undefined>;
  disabled?: boolean;
}

function appendRemarks(current: string, transcript: string): string {
  const joined = current.trim() ? `${current.trim()} ${transcript}` : transcript;
  return joined.replace(/\s+/g, ' ').trim().slice(0, REMARKS_MAX_LENGTH);
}

function RemarksField({
  name,
  value,
  onChange,
  onBlur,
  isInvalid,
  errors,
  disabled,
}: RemarksFieldProps) {
  const valueRef = useRef(value);
  valueRef.current = value;
  const translateQueueRef = useRef(Promise.resolve());
  const [isTranslating, setIsTranslating] = useState(false);

  const { isSupported, isListening, start, stop } = useSpeechToText({
    lang: 'hi-IN',
    onResult: (transcript) => {
      translateQueueRef.current = translateQueueRef.current
        .then(async () => {
          setIsTranslating(true);
          try {
            const english = await translateToEnglish(transcript);
            const next = appendRemarks(valueRef.current, english);
            valueRef.current = next;
            onChange(next);
          } catch {
            toast.error('Could not translate remarks to English. Please type them instead.');
          } finally {
            setIsTranslating(false);
          }
        })
        .catch(() => {
          setIsTranslating(false);
        });
    },
    onError: (message) => {
      toast.error(message);
    },
  });

  useEffect(() => {
    if (disabled && isListening) {
      stop();
    }
  }, [disabled, isListening, stop]);

  return (
    <Field data-invalid={isInvalid}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={name}>Remarks</FieldLabel>
        {isSupported ? (
          <Button
            type="button"
            variant={isListening ? 'destructive' : 'outline'}
            size="sm"
            className={cn('min-h-8 gap-1.5', isListening && 'animate-pulse')}
            disabled={disabled}
            aria-pressed={isListening}
            aria-label={isListening ? 'Stop voice input' : 'Start voice input for remarks'}
            onClick={() => {
              if (isListening) {
                stop();
                return;
              }
              start();
            }}
          >
            {isListening ? <MicOffIcon /> : <MicIcon />}
            {isListening ? 'Stop' : 'Speak'}
          </Button>
        ) : null}
      </div>
      <VoiceWaveform active={isListening} className="mb-1" />
      <Textarea
        id={name}
        name={name}
        value={value}
        onBlur={onBlur}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={isInvalid}
        disabled={disabled}
        placeholder={
          isListening
            ? 'Listening… speak in Hindi; remarks will appear in English'
            : 'Optional notes about the day… or tap Speak'
        }
        rows={3}
        className={cn(
          'min-h-24 resize-none',
          (isListening || isTranslating) && 'ring-2 ring-destructive/40',
        )}
      />
      {isListening || isTranslating ? (
        <p className="text-muted-foreground text-xs">
          {isTranslating
            ? 'Translating to English…'
            : 'Speak in Hindi — remarks are saved in English.'}
        </p>
      ) : null}
      {isInvalid && <FieldError errors={errors} />}
    </Field>
  );
}

export function AttendanceForm({ mode, attendance, onSuccess, onCancel }: AttendanceFormProps) {
  const { data: me } = useMe();
  const currentUserId = me?.user.id ?? '';
  const { mutateAsync: createAttendance, isPending: isCreating } = useCreateAttendance();
  const { mutateAsync: updateAttendance, isPending: isUpdating } = useUpdateAttendance();
  const isPending = isCreating || isUpdating;

  const { data: fields } = useFieldMaster();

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
        startingLocation: value.startingLocation.trim(),
        endingLocation: value.endingLocation.trim(),
        kmsTravelled: Number(value.kmsTravelled),
        remarks: value.remarks.trim() ? value.remarks.trim() : null,
        fieldIds: value.fieldIds,
      };

      if (mode === 'create') {
        await createAttendance(payload);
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

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="startingLocation">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Starting location</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="Where did you start?"
                    autoComplete="off"
                    disabled={isPending}
                    className="min-h-11"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="endingLocation">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Ending location</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="Where did you end?"
                    autoComplete="off"
                    disabled={isPending}
                    className="min-h-11"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="kmsTravelled">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Kms travelled</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="number"
                  min={0}
                  step="0.01"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="0.00"
                  autoComplete="off"
                  disabled={isPending}
                  className="min-h-11"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="fieldIds">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            const officerScope = attendance?.officer.id || currentUserId;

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
                <FieldLabel>Fields visited (optional)</FieldLabel>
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

        <form.Field name="remarks">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <RemarksField
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={field.handleChange}
                isInvalid={isInvalid}
                errors={field.state.meta.errors}
                disabled={isPending}
              />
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
