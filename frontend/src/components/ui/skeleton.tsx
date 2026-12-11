import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-element,10px)] bg-[var(--color-skeleton)] motion-safe:animate-pulse',
        className
      )}
      aria-hidden="true"
    />
  );
}
