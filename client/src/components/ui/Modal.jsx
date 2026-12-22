import { useEffect } from 'react';
import { cn } from '../../utils/cn';
import { Button } from './Button';

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      <div
        className="fixed inset-0 bg-scrim/75 transition-opacity duration-surface-enter"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative z-10 w-full rounded-lg bg-surface-container border border-outline-variant',
          'max-h-[90vh] flex flex-col overflow-hidden',
          widths[size] || widths.md
        )}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-outline-variant">
          <div>
            {title && (
              <h2 id="modal-title" className="font-headline text-headline-sm text-on-surface">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-body-sm text-on-surface-variant">{description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            icon="close"
            onClick={onClose}
            aria-label="Close modal"
          />
        </div>
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-outline-variant bg-surface-container-low">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
