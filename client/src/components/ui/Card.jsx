import { createElement } from 'react';
import { cn } from '../../utils/cn';

const variantClasses = {
  default: 'bg-surface-container-low border-outline-variant',
  elevated: 'bg-surface-container border-outline-variant',
  lowest: 'bg-surface-container-lowest border-outline-variant',
  interactive:
    'bg-surface-container-low border-outline-variant hover:bg-surface-container hover:border-outline transition-colors duration-state-change ease-state-change',
};

export function Card({
  children,
  variant = 'default',
  padding = 'p-6',
  className = '',
  as = 'div',
  ...props
}) {
  return createElement(
    as,
    {
      className: cn(
        'rounded-md border',
        variantClasses[variant] || variantClasses.default,
        padding,
        className
      ),
      ...props,
    },
    children
  );
}
