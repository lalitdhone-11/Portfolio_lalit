import { cn } from '../../utils/cn';
import { Icon } from './Icon';

const variantClasses = {
  primary:
    'bg-primary-container text-on-primary-container hover:bg-primary border border-transparent',
  secondary:
    'bg-surface-container-high text-on-surface border border-outline-variant hover:border-outline hover:bg-surface-container-highest',
  ghost:
    'bg-transparent text-on-surface-variant border border-transparent hover:bg-surface-container-high hover:text-on-surface',
  danger:
    'bg-error-container text-on-error-container border border-transparent hover:opacity-90',
  outline:
    'bg-transparent text-primary border border-outline-variant hover:border-primary hover:bg-secondary-container/30',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-label-md gap-1.5 rounded',
  md: 'px-4 py-2 text-label-lg gap-2 rounded',
  lg: 'px-6 py-3 text-label-lg gap-2 rounded',
  icon: 'p-2 rounded',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  icon,
  iconRight,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center font-label font-medium transition-colors duration-state-change ease-state-change',
        'disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap',
        variantClasses[variant] || variantClasses.primary,
        sizeClasses[size] || sizeClasses.md,
        className
      )}
      {...props}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 16 : 18} />}
    </button>
  );
}
