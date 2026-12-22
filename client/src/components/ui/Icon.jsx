import { cn } from '../../utils/cn';

export function Icon({ name, className = '', filled = false, size = 20 }) {
  return (
    <span
      className={cn('material-symbols-outlined shrink-0', className)}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
