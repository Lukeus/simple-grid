import React from 'react';
import clsx from 'clsx';
import { SortComponentProps, SortState } from '@/types';

// Sort Direction Icons
export function SortAscIcon({ className }: { className?: string }) {
  return (
    <svg
      className={clsx('simple-grid__sort-icon', className)}
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
    >
      <path d="M6 2l4 4H8v4H4V6H2l4-4z" />
    </svg>
  );
}

export function SortDescIcon({ className }: { className?: string }) {
  return (
    <svg
      className={clsx('simple-grid__sort-icon', className)}
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
    >
      <path d="M6 10L2 6h2V2h4v4h2l-4 4z" />
    </svg>
  );
}

export function SortNeutralIcon({ className }: { className?: string }) {
  return (
    <svg
      className={clsx('simple-grid__sort-icon', className)}
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
    >
      <path d="M4 3l2-2 2 2H6v2H4V3zM8 9l-2 2-2-2h2V7h2v2z" opacity="0.3" />
    </svg>
  );
}

// Sort Indicator Component
export function SortIndicator({
  column,
  sortState,
  multiSort,
  onSort,
  onClearAll,
}: SortComponentProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!sortState) {
      onSort('asc');
    } else if (sortState.direction === 'asc') {
      onSort('desc');
    } else {
      // If shift is held and multiSort is enabled, just remove this column's sort
      // Otherwise cycle back to no sort
      onSort(null);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if (multiSort && onClearAll) {
      e.preventDefault();
      onClearAll();
    }
  };

  const renderSortIcon = () => {
    if (!sortState) {
      return <SortNeutralIcon />;
    }

    return sortState.direction === 'asc' ? <SortAscIcon /> : <SortDescIcon />;
  };

  const getSortPriority = () => {
    if (!multiSort || !sortState || sortState.priority === undefined) {
      return null;
    }

    return sortState.priority + 1; // Display as 1-based
  };

  const priority = getSortPriority();

  return (
    <div
      className={clsx('simple-grid__sort-indicator', {
        'simple-grid__sort-indicator--active': !!sortState,
        'simple-grid__sort-indicator--multi': multiSort,
      })}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      title={
        multiSort
          ? `Click to sort, Shift+click for multi-sort, right-click to clear all`
          : `Click to sort by ${column.title}`
      }
    >
      {renderSortIcon()}
      {priority !== null && (
        <span className="simple-grid__sort-priority">{priority}</span>
      )}
    </div>
  );
}

// Sort Header Component (complete header cell with sort)
export function SortableHeaderCell({
  column,
  sortState,
  multiSort,
  onSort,
  onClearAll,
  children,
  className,
  style,
  ...props
}: {
  column: any;
  sortState?: SortState | undefined;
  multiSort: boolean;
  onSort: (direction: 'asc' | 'desc' | null) => void;
  onClearAll?: (() => void) | undefined;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
} & React.HTMLAttributes<HTMLDivElement>) {
  const handleHeaderClick = (e: React.MouseEvent) => {
    if (!column.sortable) return;

    // Don't sort if clicking on filter controls or other interactive elements
    const target = e.target as HTMLElement;
    if (
      target.closest(
        '.simple-grid__filter-container, .simple-grid__quick-filter'
      )
    ) {
      return;
    }

    if (!sortState) {
      onSort('asc');
    } else if (sortState.direction === 'asc') {
      onSort('desc');
    } else {
      onSort(null);
    }
  };

  return (
    <div
      className={clsx(
        'simple-grid__header-cell',
        'simple-grid__sortable-header-cell',
        {
          'simple-grid__header-cell--sortable': column.sortable,
          'simple-grid__header-cell--sorted': !!sortState,
        },
        className
      )}
      style={style}
      onClick={handleHeaderClick}
      {...props}
    >
      <div className="simple-grid__header-cell-content">
        <span className="simple-grid__header-title">{column.title}</span>

        {children}

        {column.sortable && (
          <SortIndicator
            column={column}
            sortState={sortState}
            multiSort={multiSort}
            onSort={onSort}
            onClearAll={onClearAll || undefined}
          />
        )}
      </div>
    </div>
  );
}

// Sort Controls Bar (shows active sorts and allows clearing)
export function SortBar({
  sortStates,
  columns,
  onClearSort,
  onClearAllSorts,
}: {
  sortStates: SortState[];
  columns: any[];
  onClearSort: (columnId: string) => void;
  onClearAllSorts: () => void;
}) {
  if (sortStates.length === 0) return null;

  // Sort by priority for display
  const sortedStates = [...sortStates].sort((a, b) => {
    const priorityA = a.priority ?? 0;
    const priorityB = b.priority ?? 0;
    return priorityA - priorityB;
  });

  return (
    <div className="simple-grid__sort-bar">
      <div className="simple-grid__sort-bar-content">
        <span className="simple-grid__sort-bar-label">Sorted by:</span>

        <div className="simple-grid__sort-badges">
          {sortedStates.map(sortState => {
            const column = columns.find(col => col.id === sortState.columnId);
            if (!column) return null;

            return (
              <div key={sortState.columnId} className="simple-grid__sort-badge">
                <span className="simple-grid__sort-badge-text">
                  {column.title}
                </span>

                <span className="simple-grid__sort-badge-direction">
                  {sortState.direction === 'asc' ? (
                    <SortAscIcon />
                  ) : (
                    <SortDescIcon />
                  )}
                </span>

                {sortedStates.length > 1 && (
                  <span className="simple-grid__sort-badge-priority">
                    {(sortState.priority ?? 0) + 1}
                  </span>
                )}

                <button
                  className="simple-grid__sort-badge-remove"
                  onClick={() => onClearSort(sortState.columnId)}
                  title={`Remove sort from ${column.title}`}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        <button
          className="simple-grid__sort-clear-all"
          onClick={onClearAllSorts}
          title="Clear all sorting"
        >
          Clear All
        </button>
      </div>
    </div>
  );
}

// Sort Menu Component (dropdown with sort options)
export function SortMenu({
  sortState,
  multiSort,
  onSort,
  onClearAll,
  isOpen,
  onClose,
}: {
  sortState?: SortState;
  multiSort: boolean;
  onSort: (direction: 'asc' | 'desc' | null) => void;
  onClearAll?: () => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const handleSort = (direction: 'asc' | 'desc' | null) => {
    onSort(direction);
    onClose();
  };

  return (
    <div className="simple-grid__sort-menu">
      <button
        className={clsx('simple-grid__sort-menu-item', {
          'simple-grid__sort-menu-item--active': sortState?.direction === 'asc',
        })}
        onClick={() => handleSort('asc')}
      >
        <SortAscIcon />
        Sort Ascending
      </button>

      <button
        className={clsx('simple-grid__sort-menu-item', {
          'simple-grid__sort-menu-item--active':
            sortState?.direction === 'desc',
        })}
        onClick={() => handleSort('desc')}
      >
        <SortDescIcon />
        Sort Descending
      </button>

      {sortState && (
        <button
          className="simple-grid__sort-menu-item"
          onClick={() => handleSort(null)}
        >
          Remove Sort
        </button>
      )}

      {multiSort && onClearAll && (
        <>
          <div className="simple-grid__sort-menu-separator" />
          <button
            className="simple-grid__sort-menu-item"
            onClick={() => {
              onClearAll();
              onClose();
            }}
          >
            Clear All Sorts
          </button>
        </>
      )}
    </div>
  );
}
