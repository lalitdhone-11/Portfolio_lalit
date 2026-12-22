import { cn } from '../../utils/cn';
import { Icon } from './Icon';

export function EmptyState({
  icon = 'folder_open',
  title = 'Nothing here yet',
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center px-6 py-14 rounded-md border border-dashed border-outline-variant bg-surface-container-low/60',
        className
      )}
    >
      <div className="w-11 h-11 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary mb-4">
        <Icon name={icon} size={22} />
      </div>
      <h3 className="font-headline text-headline-sm text-on-surface">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-body-sm text-on-surface-variant">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
