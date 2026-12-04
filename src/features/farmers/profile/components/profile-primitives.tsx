import { Link } from '@tanstack/react-router';
import { AlertCircle, type LucideIcon, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

const AVATAR_SIZES = {
  sm: 'size-9 rounded-xl text-xs',
  md: 'size-12 rounded-2xl text-sm',
  lg: 'size-16 rounded-3xl text-xl sm:size-20 sm:text-2xl',
} as const;

export function ProfileAvatar({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: keyof typeof AVATAR_SIZES;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center bg-primary/10 font-heading font-semibold text-primary ring-1 ring-primary/20',
        AVATAR_SIZES[size],
        className,
      )}
    >
      {initialsOf(name)}
    </div>
  );
}

export function StatusPill({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5',
        active
          ? 'border-primary/25 bg-primary/10 text-primary'
          : 'border-border bg-muted text-muted-foreground',
      )}
    >
      <span
        aria-hidden
        className={cn('size-1.5 rounded-full', active ? 'bg-primary' : 'bg-muted-foreground/60')}
      />
      {children}
    </Badge>
  );
}

export function MetaItem({
  icon: Icon,
  children,
  href,
  className,
}: {
  icon: LucideIcon;
  children: ReactNode;
  href?: string;
  className?: string;
}) {
  const content = (
    <>
      <Icon className="size-4 shrink-0 text-muted-foreground/80" aria-hidden />
      <span className="truncate">{children}</span>
    </>
  );
  const base = 'inline-flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground';
  if (href) {
    return (
      <a href={href} className={cn(base, 'transition-colors hover:text-foreground', className)}>
        {content}
      </a>
    );
  }
  return <span className={cn(base, className)}>{content}</span>;
}

export function InlineStat({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold tracking-tight tabular-nums">{value}</dd>
    </div>
  );
}

export function SummaryStrip({ children }: { children: ReactNode }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 rounded-2xl bg-muted/50 px-4 py-3 sm:flex sm:flex-wrap sm:gap-x-10">
      {children}
    </dl>
  );
}

export function FarmerLink({
  id,
  name,
  accountNumber,
  className,
}: {
  id: string;
  name: string;
  accountNumber?: string | null;
  className?: string;
}) {
  return (
    <Link
      to="/farmers/$id"
      params={{ id }}
      className={cn(
        'inline-flex min-w-0 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline',
        className,
      )}
    >
      <ProfileAvatar name={name} size="sm" className="size-5 rounded-md text-[10px]" />
      <span className="truncate">{name}</span>
      {accountNumber ? (
        <span className="shrink-0 font-normal text-muted-foreground">#{accountNumber}</span>
      ) : null}
    </Link>
  );
}

export function FilterChips<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string; count?: number }[];
  label: string;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none sm:h-8',
                active
                  ? 'border-primary/30 bg-primary/10 text-primary'
                  : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {option.label}
              {option.count != null ? (
                <span
                  className={cn(
                    'rounded-full px-1.5 text-xs tabular-nums',
                    active ? 'bg-primary/15' : 'bg-muted',
                  )}
                >
                  {option.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TabEmpty({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Empty className="border p-8 sm:p-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function TabSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <Skeleton className="h-14 w-full rounded-2xl" />
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
        <Skeleton key={index} className="h-36 w-full rounded-3xl" />
      ))}
    </div>
  );
}

export function TabError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm"
    >
      <p className="flex items-center gap-2 text-destructive">
        <AlertCircle className="size-4 shrink-0" aria-hidden />
        {message}
      </p>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw data-icon="inline-start" />
          Retry
        </Button>
      ) : null}
    </div>
  );
}
