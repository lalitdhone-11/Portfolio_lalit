import { cn } from '../../utils/cn';

export function Textarea({
  id,
  label,
  error,
  hint,
  rows = 4,
  className = '',
  textareaClassName = '',
  ...props
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block font-label text-label-lg text-on-surface">
          {label}
          {props.required && <span className="text-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(
          'w-full rounded bg-surface-container-lowest border px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline resize-y',
          'transition-colors duration-state-change ease-state-change',
          'focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40',
          error ? 'border-error' : 'border-outline-variant hover:border-outline',
          textareaClassName
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-body-sm text-error">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${id}-hint`} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  );
}
