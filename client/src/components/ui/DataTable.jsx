import { cn } from '../../utils/cn';
import { EmptyState } from './EmptyState';

export function DataTable({
  columns,
  rows,
  rowKey = 'id',
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or adding a new item.',
  className = '',
  onRowClick,
}) {
  if (!rows || rows.length === 0) {
    return (
      <EmptyState
        icon="inbox"
        title={emptyTitle}
        description={emptyDescription}
        className={className}
      />
    );
  }

  return (
    <div
      className={cn(
        'w-full overflow-x-auto rounded-md border border-outline-variant bg-surface-container-low',
        className
      )}
    >
      <table className="w-full text-left border-collapse min-w-[640px]">
        <thead>
          <tr className="border-b border-outline-variant bg-surface-container-lowest">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant',
                  col.align === 'right' && 'text-right',
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/60">
          {rows.map((row) => (
            <tr
              key={row[rowKey]}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'transition-colors duration-state-change',
                onRowClick
                  ? 'cursor-pointer hover:bg-surface-container'
                  : 'hover:bg-surface-container/60'
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-4 py-3.5 text-body-sm text-on-surface align-middle',
                    col.align === 'right' && 'text-right',
                    col.className
                  )}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
