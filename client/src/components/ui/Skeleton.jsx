import { cn } from '../../utils/cn';

export function Skeleton({ className = '' }) {
  return (
    <div
      className={cn('animate-pulse rounded bg-surface-container-high', className)}
      aria-hidden="true"
    />
  );
}
