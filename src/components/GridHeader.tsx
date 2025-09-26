import React from 'react';
import clsx from 'clsx';

import { GridColumn } from '@/types';
import { useGrid } from './GridProvider';

interface HeaderCellProps {
  column: GridColumn;
  index: number;
}

function HeaderCell({ column }: HeaderCellProps) {
  const { theme, config } = useGrid();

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

  const handleSort = () => {
    if (!config.sorting?.enabled || !column.sortable) return;
    
    // TODO: Implement sorting logic
    console.log(`Sorting column ${column.id}`);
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
    <div
      className={clsx('simple-grid__header-cell', {
        'simple-grid__header-cell--sortable': column.sortable && config.sorting?.enabled,
        'simple-grid__header-cell--resizable': column.resizable && config.resizing?.columns,
      })}
      style={cellStyle}
      onClick={handleSort}
      data-testid={`header-cell-${column.id}`}
    >
      <span className="simple-grid__header-title">{column.title}</span>
      
      {column.sortable && config.sorting?.enabled && (
        <span className="simple-grid__sort-indicator">
          {/* TODO: Add sort direction icons */}
        </span>
      )}
      
      {column.resizable && config.resizing?.columns && (
        <div
          className="simple-grid__resize-handle"
          onMouseDown={handleResize}
          onClick={(e) => e.stopPropagation()}
        />
      )}
    </div>
  );
}

export function GridHeader() {
  const { columns, theme } = useGrid();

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
      <div className="simple-grid__header-row">
        {columns.map((column, index) => (
          <HeaderCell
            key={column.id}
            column={column}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}