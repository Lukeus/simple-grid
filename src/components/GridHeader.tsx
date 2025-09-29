import React from 'react';
import clsx from 'clsx';

import { GridColumn } from '@/types';
import { useGrid } from './GridProvider';
import { SortableHeaderCell, SortBar } from './SortComponents';
import { FilterInput, QuickFilterInput, FilterBar } from './FilterComponents';

interface HeaderCellProps {
  column: GridColumn;
  index: number;
}

function HeaderCell({ column }: HeaderCellProps) {
  const {
    theme,
    config,
    sortState,
    filterState,
    addSort,
    removeSort,
    clearSort,
    addFilter,
    removeFilter,
  } = useGrid();

  // Get current sort state for this column
  const columnSortState = sortState.find(s => s.columnId === column.id);

  // Get current filter for this column
  const columnFilter = filterState.conditions.find(
    c => c.columnId === column.id
  );

  const handleResize = (e: React.MouseEvent) => {
    if (!config.resizing?.columns) return;

    e.preventDefault();
    const startX = e.clientX;
    const startWidth = column.width;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const newWidth = Math.max(50, startWidth + deltaX); // Minimum width of 50px

      // TODO: Update column width in context
      console.log(`Resizing column ${column.id} to ${newWidth}px`);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleSort = (direction: 'asc' | 'desc' | null) => {
    if (!config.sorting?.enabled || !column.sortable) return;

    if (direction === null) {
      removeSort(column.id);
    } else {
      addSort(column.id, direction);
    }
  };

  const handleFilter = (operator: any, value: any, value2?: any) => {
    if (!config.filtering?.enabled || !column.filterable) return;

    addFilter({
      columnId: column.id,
      operator,
      value,
      value2,
    });
  };

  const handleClearFilter = () => {
    removeFilter(column.id);
  };

  const cellStyle: React.CSSProperties = {
    width: `${column.width}px`,
    minWidth: `${column.minWidth ?? 50}px`,
    maxWidth: column.maxWidth ? `${column.maxWidth}px` : undefined,
    backgroundColor: theme.colors.headerBackground,
    color: theme.colors.headerTextColor,
    padding: theme.spacing.headerPadding,
    border: theme.borders.header,
    fontFamily: theme.fonts.family,
    fontSize: theme.fonts.size,
    fontWeight: theme.fonts.weight,
  };

  return (
    <SortableHeaderCell
      column={column}
      sortState={columnSortState || undefined}
      multiSort={config.sorting?.multiple ?? false}
      onSort={handleSort}
      onClearAll={clearSort}
      className={clsx('simple-grid__header-cell', {
        'simple-grid__header-cell--filterable':
          column.filterable && config.filtering?.enabled,
        'simple-grid__header-cell--resizable':
          column.resizable && config.resizing?.columns,
        'simple-grid__header-cell--filtered': !!columnFilter,
      })}
      style={cellStyle}
      data-testid={`header-cell-${column.id}`}
    >
      {/* Filter Controls */}
      {column.filterable && config.filtering?.enabled && (
        <div className="simple-grid__header-filters">
          {config.filtering.mode === 'header' && (
            <FilterInput
              column={column}
              value={columnFilter?.value}
              operator={columnFilter?.operator || 'contains'}
              onChange={handleFilter}
              onClear={handleClearFilter}
              onApply={() => {}}
            />
          )}

          {config.filtering.mode === 'row' && (
            <QuickFilterInput
              column={column}
              value={columnFilter?.value}
              onChange={value => handleFilter('contains', value)}
              onClear={handleClearFilter}
            />
          )}
        </div>
      )}

      {/* Resize Handle */}
      {column.resizable && config.resizing?.columns && (
        <div
          className="simple-grid__resize-handle"
          onMouseDown={handleResize}
          onClick={e => e.stopPropagation()}
        />
      )}
    </SortableHeaderCell>
  );
}

export function GridHeader() {
  const {
    columns,
    theme,
    sortState,
    filterState,
    removeSort,
    clearSort,
    removeFilter,
    clearFilters,
    setFilterState,
  } = useGrid();

  const headerStyle: React.CSSProperties = {
    backgroundColor: theme.colors.headerBackground,
    borderBottom: theme.borders.header,
  };

  return (
    <div
      className="simple-grid__header"
      style={headerStyle}
      data-testid="grid-header"
    >
      {/* Active Filters Bar */}
      <FilterBar
        filterState={filterState}
        columns={columns}
        onRemoveFilter={removeFilter}
        onClearAll={clearFilters}
        onLogicalOperatorChange={operator =>
          setFilterState({ ...filterState, logicalOperator: operator })
        }
      />

      {/* Active Sorts Bar */}
      <SortBar
        sortStates={sortState}
        columns={columns}
        onClearSort={removeSort}
        onClearAllSorts={clearSort}
      />

      {/* Header Row */}
      <div className="simple-grid__header-row">
        {columns.map((column, index) => (
          <HeaderCell key={column.id} column={column} index={index} />
        ))}
      </div>
    </div>
  );
}
