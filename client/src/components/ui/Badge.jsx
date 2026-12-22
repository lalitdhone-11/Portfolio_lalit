import { cn } from '../../utils/cn';

const toneClasses = {
  neutral: 'bg-surface-container-high text-on-surface-variant border-outline-variant',
  primary: 'bg-secondary-container/60 text-primary border-primary/30',
  success: 'bg-success/10 text-success border-success/30',
  warning: 'bg-warning/10 text-warning border-warning/30',
  error: 'bg-error-container/60 text-error border-error/30',
};

export function Badge({
  children,
  tone = 'neutral',
  dot = false,
  mono = true,
  className = '',
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-label-sm leading-none',
        mono ? 'font-mono' : 'font-label',
        toneClasses[tone] || toneClasses.neutral,
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full shrink-0',
            tone === 'success' && 'bg-success',
            tone === 'warning' && 'bg-warning',
            tone === 'error' && 'bg-error',
            tone === 'primary' && 'bg-primary',
            tone === 'neutral' && 'bg-outline'
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
