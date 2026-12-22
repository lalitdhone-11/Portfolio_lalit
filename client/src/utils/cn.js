/**
 * Lightweight conditional class name combiner.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
