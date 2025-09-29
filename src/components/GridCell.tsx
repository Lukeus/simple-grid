import React, { useCallback, useState } from 'react';
import clsx from 'clsx';

import { GridPosition, CellValue, GridColumn } from '@/types';
import { formatCellValue, convertCellValue, validateCellValue } from '@/utils';
import { useGrid } from './GridProvider';

interface CellEditorProps {
  value: CellValue;
  position: GridPosition;
  column: GridColumn;
}

function CellEditor({ value, position, column }: CellEditorProps) {
  const { updateCell, setEditingCell } = useGrid();
  const [editValue, setEditValue] = useState(String(value || ''));
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditValue(e.target.value);

    // Clear previous error
    setError(null);
  };

  const handleCommit = useCallback(() => {
    // Validate the value
    const convertedValue = convertCellValue(editValue, column.type);
    const validationError = validateCellValue(convertedValue, column);

    if (validationError) {
      setError(validationError);
      return; // Don't commit invalid values
    }

    const cellUpdate: any = { value: convertedValue };
    if (validationError === null) {
      cellUpdate.error = undefined;
    }
    updateCell(position, cellUpdate);
    setEditingCell(null);
  }, [editValue, position, column, updateCell, setEditingCell]);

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
    } else if (e.key === 'Tab') {
      e.preventDefault();
      handleCommit();
      // TODO: Move to next cell
    }
  };

  const getInputType = () => {
    switch (column.type) {
      case 'number':
        return 'number';
      case 'date':
        return 'date';
      case 'boolean':
        return 'checkbox';
      default:
        return 'text';
    }
  };

  // For boolean type, render checkbox
  if (column.type === 'boolean') {
    return (
      <input
        className="simple-grid__cell-editor simple-grid__cell-editor--checkbox"
        type="checkbox"
        checked={editValue === 'true' || String(editValue) === 'true'}
        onChange={e => setEditValue(String(e.target.checked))}
        onKeyDown={handleKeyDown}
        onBlur={handleCommit}
        autoFocus
        style={{
          margin: 0,
          cursor: 'pointer',
        }}
      />
    );
  }

  return (
    <div className="simple-grid__cell-editor-container">
      <input
        className={clsx('simple-grid__cell-editor', {
          'simple-grid__cell-editor--error': error,
        })}
        type={getInputType()}
        value={editValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleCommit}
        autoFocus
        style={{
          width: '100%',
          border: error ? '1px solid #dc3545' : 'none',
          background: 'transparent',
          outline: 'none',
          padding: 0,
          margin: 0,
          fontSize: 'inherit',
          fontFamily: 'inherit',
        }}
      />
      {error && (
        <div
          className="simple-grid__cell-editor-error"
          style={{
            position: 'absolute',
            bottom: '-20px',
            left: 0,
            fontSize: '12px',
            color: '#dc3545',
            backgroundColor: '#fff',
            border: '1px solid #dc3545',
            borderRadius: '3px',
            padding: '2px 6px',
            zIndex: 1000,
            whiteSpace: 'nowrap',
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
}

interface GridCellProps {
  rowIndex: number;
  columnIndex: number;
  position: GridPosition;
  onSelectionStart?: (position: GridPosition) => void;
  onSelectionUpdate?: (position: GridPosition) => void;
  onSelectionEnd?: () => void;
}

export function GridCell({
  rowIndex,
  columnIndex,
  position,
  onSelectionStart,
  onSelectionUpdate,
}: GridCellProps) {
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
  const isEditing =
    editingCell &&
    editingCell.row === position.row &&
    editingCell.column === position.column;

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (!config.selection?.mode || config.selection.mode === 'none') return;

      // Handle different selection modes
      if (e.ctrlKey || e.metaKey) {
        // Multi-select mode (for future implementation)
        // For now, just select single cell
        const newSelection = {
          startRow: position.row,
          startColumn: position.column,
          endRow: position.row,
          endColumn: position.column,
        };
        setSelection(newSelection);
      } else if (e.shiftKey && selection) {
        // Extend selection
        const newSelection = {
          startRow: selection.startRow,
          startColumn: selection.startColumn,
          endRow: position.row,
          endColumn: position.column,
        };
        setSelection(newSelection);
      } else {
        // Single cell selection
        const newSelection = {
          startRow: position.row,
          startColumn: position.column,
          endRow: position.row,
          endColumn: position.column,
        };
        setSelection(newSelection);
      }
    },
    [position, config.selection, setSelection, selection]
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (!config.editing?.enabled) return;
      if (config.editing.mode !== 'doubleClick') return;
      if (cell?.readonly || column.readonly) return;

      setEditingCell(position);
    },
    [position, config.editing, cell, column, setEditingCell]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (isEditing) return; // Let editor handle keys

      if (e.key === 'Enter' && config.editing?.enabled) {
        if (cell?.readonly || column.readonly) return;
        setEditingCell(position);
      } else if (e.key === 'F2' && config.editing?.enabled) {
        if (cell?.readonly || column.readonly) return;
        setEditingCell(position);
      }
    },
    [isEditing, config.editing, cell, column, position, setEditingCell]
  );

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
    position: 'relative',
    cursor:
      config.editing?.enabled && !cell?.readonly && !column.readonly
        ? 'cell'
        : 'default',
  };

  const getCellContent = () => {
    if (isEditing) {
      return (
        <CellEditor value={cell?.value} position={position} column={column} />
      );
    }

    // Custom renderer
    if (column.renderer) {
      return column.renderer({
        value: cell?.value,
        cell: cell!,
        row,
        column,
        rowIndex,
        columnIndex,
        isSelected,
        isEditing: false,
      });
    }

    // Default formatted value
    return (
      <span className="simple-grid__cell-content">
        {formatCellValue(cell?.value, column.type)}
      </span>
    );
  };

  return (
    <div
      className={clsx('simple-grid__cell', {
        'simple-grid__cell--selected': isSelected,
        'simple-grid__cell--editing': isEditing,
        'simple-grid__cell--readonly': cell?.readonly || column.readonly,
        'simple-grid__cell--error': cell?.error,
        'simple-grid__cell--editable':
          config.editing?.enabled && !cell?.readonly && !column.readonly,
      })}
      style={cellStyle}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onKeyDown={handleKeyDown}
      onMouseDown={e => {
        if (e.button === 0 && onSelectionStart) {
          // Left button only
          onSelectionStart(position);
        }
      }}
      onMouseEnter={() => {
        if (onSelectionUpdate) {
          onSelectionUpdate(position);
        }
      }}
      tabIndex={isSelected ? 0 : -1}
      data-testid={`cell-${position.row}-${position.column}`}
      data-row={position.row}
      data-column={position.column}
      data-cell-id={`${rowIndex}-${columnIndex}`}
    >
      {getCellContent()}

      {cell?.error && !isEditing && (
        <div
          className="simple-grid__cell-error"
          title={cell.error}
          style={{
            position: 'absolute',
            top: '2px',
            right: '2px',
            width: '12px',
            height: '12px',
            backgroundColor: '#dc3545',
            color: 'white',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '8px',
            fontWeight: 'bold',
            cursor: 'help',
          }}
        >
          !
        </div>
      )}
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
