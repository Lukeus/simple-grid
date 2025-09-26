import React, { useCallback } from 'react';
import clsx from 'clsx';

import { GridEventHandlers, GridPosition, CellValue } from '@/types';
import { formatCellValue } from '@/utils';
import { useGrid } from './GridProvider';

interface CellProps {
  rowIndex: number;
  columnIndex: number;
  position: GridPosition;
}

function Cell({ rowIndex, columnIndex, position }: CellProps) {
  const { 
    data, 
    columns, 
    selection, 
    editingCell, 
    theme, 
    config,
    setSelection,
    setEditingCell,
  } = useGrid();

  const row = data[rowIndex];
  const column = columns[columnIndex];
  
  if (!row || !column) return null;

  const cell = row.cells[column.id];
  const isSelected = isPositionInSelection(position, selection);
  const isEditing = editingCell && 
    editingCell.row === position.row && 
    editingCell.column === position.column;

  const handleClick = useCallback((_e: React.MouseEvent) => {
    if (!config.selection?.mode || config.selection.mode === 'none') return;

    const newSelection = {
      startRow: position.row,
      startColumn: position.column,
      endRow: position.row,
      endColumn: position.column,
    };

    setSelection(newSelection);
  }, [position, config.selection, setSelection]);

  const handleDoubleClick = useCallback(() => {
    if (!config.editing?.enabled) return;
    if (config.editing.mode !== 'doubleClick') return;
    if (cell?.readonly || column.readonly) return;

    setEditingCell(position);
  }, [position, config.editing, cell, column, setEditingCell]);

  const cellStyle: React.CSSProperties = {
    width: `${column.width}px`,
    minWidth: `${column.minWidth ?? 50}px`,
    maxWidth: column.maxWidth ? `${column.maxWidth}px` : undefined,
    backgroundColor: isSelected 
      ? theme.colors.selectedBackground 
      : cell?.style?.backgroundColor || theme.colors.background,
    color: cell?.style?.color || theme.colors.textColor,
    padding: theme.spacing.cellPadding,
    border: isSelected ? theme.borders.selected : theme.borders.cell,
    fontFamily: theme.fonts.family,
    fontSize: theme.fonts.size,
    fontWeight: cell?.style?.fontWeight || theme.fonts.weight,
    textAlign: cell?.style?.textAlign || 'left',
  };

  return (
    <div
      className={clsx('simple-grid__cell', {
        'simple-grid__cell--selected': isSelected,
        'simple-grid__cell--editing': isEditing,
        'simple-grid__cell--readonly': cell?.readonly || column.readonly,
        'simple-grid__cell--error': cell?.error,
      })}
      style={cellStyle}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      data-testid={`cell-${position.row}-${position.column}`}
      data-row={position.row}
      data-column={position.column}
    >
      {isEditing ? (
        <CellEditor
          value={cell?.value}
          position={position}
          column={column}
        />
      ) : (
        <span className="simple-grid__cell-content">
          {formatCellValue(cell?.value, column.type)}
        </span>
      )}
      
      {cell?.error && (
        <div className="simple-grid__cell-error" title={cell.error}>
          !
        </div>
      )}
    </div>
  );
}

interface CellEditorProps {
  value: CellValue;
  position: GridPosition;
  column: any;
}

function CellEditor({ value, position }: CellEditorProps) {
  const { updateCell, setEditingCell } = useGrid();
  const [editValue, setEditValue] = React.useState(String(value || ''));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditValue(e.target.value);
  };

  const handleCommit = useCallback(() => {
    updateCell(position, { value: editValue });
    setEditingCell(null);
  }, [editValue, position, updateCell, setEditingCell]);

  const handleCancel = useCallback(() => {
    setEditingCell(null);
  }, [setEditingCell]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCommit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  return (
    <input
      className="simple-grid__cell-editor"
      type="text"
      value={editValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={handleCommit}
      autoFocus
      style={{
        width: '100%',
        border: 'none',
        background: 'transparent',
        outline: 'none',
        padding: 0,
        margin: 0,
        fontSize: 'inherit',
        fontFamily: 'inherit',
      }}
    />
  );
}

interface RowProps {
  rowIndex: number;
}

function Row({ rowIndex }: RowProps) {
  const { columns } = useGrid();

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    minHeight: '32px', // Default row height
  };

  return (
    <div 
      className="simple-grid__row" 
      style={rowStyle}
      data-testid={`row-${rowIndex}`}
    >
      {columns.map((column, columnIndex) => (
        <Cell
          key={column.id}
          rowIndex={rowIndex}
          columnIndex={columnIndex}
          position={{ row: rowIndex, column: columnIndex }}
        />
      ))}
    </div>
  );
}

interface GridBodyProps {
  eventHandlers?: GridEventHandlers;
}

export function GridBody(_props: GridBodyProps) {
  const { data, theme } = useGrid();

  const bodyStyle: React.CSSProperties = {
    flex: 1,
    overflow: 'auto',
    backgroundColor: theme.colors.background,
  };

  // TODO: Implement virtualization when enabled
  const visibleRows = data;

  return (
    <div 
      className="simple-grid__body" 
      style={bodyStyle}
      data-testid="grid-body"
    >
      <div className="simple-grid__rows">
        {visibleRows.map((_, rowIndex) => (
          <Row key={rowIndex} rowIndex={rowIndex} />
        ))}
      </div>
    </div>
  );
}

// Helper function to check if position is in selection
function isPositionInSelection(
  position: GridPosition, 
  selection: any
): boolean {
  if (!selection) return false;

  return (
    position.row >= Math.min(selection.startRow, selection.endRow) &&
    position.row <= Math.max(selection.startRow, selection.endRow) &&
    position.column >= Math.min(selection.startColumn, selection.endColumn) &&
    position.column <= Math.max(selection.startColumn, selection.endColumn)
  );
}