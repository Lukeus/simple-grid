import { useCallback, useEffect } from 'react';
import { GridData, GridColumn, GridPosition, GridSelection } from '@/types';

export interface ExcelNavigationOptions {
  data: GridData;
  columns: GridColumn[];
  currentPosition: GridPosition | null;
  selection: GridSelection | null;
  onPositionChange: (position: GridPosition, extendSelection?: boolean) => void;
  onStartEdit?: () => void;
  onClearSelection?: () => void;
  onCopy?: () => void;
  onPaste?: () => void;
  onCut?: () => void;
  disabled?: boolean;
}

export function useExcelNavigation({
  data,
  columns,
  currentPosition,
  selection,
  onPositionChange,
  onStartEdit,
  onClearSelection,
  onCopy,
  onPaste,
  onCut,
  disabled = false,
}: ExcelNavigationOptions) {
  // Find the next non-empty cell in a direction
  const findNextDataCell = useCallback(
    (
      startPos: GridPosition,
      direction: 'up' | 'down' | 'left' | 'right'
    ): GridPosition => {
      let { row, column } = startPos;

      const moveInDirection = () => {
        switch (direction) {
          case 'up':
            row = Math.max(0, row - 1);
            break;
          case 'down':
            row = Math.min(data.length - 1, row + 1);
            break;
          case 'left':
            column = Math.max(0, column - 1);
            break;
          case 'right':
            column = Math.min(columns.length - 1, column + 1);
            break;
        }
      };

      const hasData = (r: number, c: number) => {
        const gridRow = data[r];
        const col = columns[c];
        if (!gridRow || !col) return false;

        const cell = gridRow.cells[col.id];
        const value = cell?.value;
        return value !== null && value !== undefined && value !== '';
      };

      const currentHasData = hasData(row, column);

      // If current cell has data, move to the last cell with data
      if (currentHasData) {
        let maxIterations = Math.max(data.length, columns.length);
        while (maxIterations > 0) {
          const nextRow =
            direction === 'up'
              ? Math.max(0, row - 1)
              : direction === 'down'
                ? Math.min(data.length - 1, row + 1)
                : row;
          const nextCol =
            direction === 'left'
              ? Math.max(0, column - 1)
              : direction === 'right'
                ? Math.min(columns.length - 1, column + 1)
                : column;

          if (nextRow === row && nextCol === column) break; // Reached boundary
          if (!hasData(nextRow, nextCol)) break; // Next cell is empty

          row = nextRow;
          column = nextCol;
          maxIterations--;
        }
      } else {
        // If current cell is empty, move to the next cell with data
        let maxIterations = Math.max(data.length, columns.length);
        while (maxIterations > 0) {
          moveInDirection();
          if (hasData(row, column)) break;

          // Check if we've reached boundaries
          if (
            (direction === 'up' && row === 0) ||
            (direction === 'down' && row === data.length - 1) ||
            (direction === 'left' && column === 0) ||
            (direction === 'right' && column === columns.length - 1)
          ) {
            break;
          }
          maxIterations--;
        }
      }

      return { row, column };
    },
    [data, columns]
  );

  // Handle smart Enter navigation (move down, or to next row start)
  const handleSmartEnter = useCallback(
    (extendSelection = false) => {
      if (!currentPosition) return;

      const { row, column } = currentPosition;

      if (extendSelection && selection) {
        // Extend selection downward
        const newRow = Math.min(data.length - 1, row + 1);
        onPositionChange({ row: newRow, column }, true);
      } else {
        // Move to next row
        if (row < data.length - 1) {
          onPositionChange({ row: row + 1, column }, false);
        }
      }
    },
    [currentPosition, selection, data.length, onPositionChange]
  );

  // Handle smart Tab navigation (move right, or to next row start)
  const handleSmartTab = useCallback(
    (backwards = false, extendSelection = false) => {
      if (!currentPosition) return;

      const { row, column } = currentPosition;

      if (backwards) {
        if (extendSelection && selection) {
          // Extend selection leftward
          const newCol = Math.max(0, column - 1);
          onPositionChange({ row, column: newCol }, true);
        } else {
          // Move left, or to end of previous row
          if (column > 0) {
            onPositionChange({ row, column: column - 1 }, false);
          } else if (row > 0) {
            onPositionChange(
              { row: row - 1, column: columns.length - 1 },
              false
            );
          }
        }
      } else {
        if (extendSelection && selection) {
          // Extend selection rightward
          const newCol = Math.min(columns.length - 1, column + 1);
          onPositionChange({ row, column: newCol }, true);
        } else {
          // Move right, or to start of next row
          if (column < columns.length - 1) {
            onPositionChange({ row, column: column + 1 }, false);
          } else if (row < data.length - 1) {
            onPositionChange({ row: row + 1, column: 0 }, false);
          }
        }
      }
    },
    [currentPosition, selection, data.length, columns.length, onPositionChange]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (disabled || !currentPosition) return;

      // Don't handle keys if user is editing
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true'
      ) {
        return;
      }

      const { row, column } = currentPosition;
      const extendSelection = e.shiftKey;
      const isCtrlKey = e.ctrlKey || e.metaKey;

      let newPosition: GridPosition | null = null;
      let preventDefault = true;

      switch (e.key) {
        // Basic arrow navigation
        case 'ArrowUp':
          if (isCtrlKey) {
            // Ctrl+Up: Jump to data boundary or top
            newPosition = findNextDataCell(currentPosition, 'up');
          } else {
            // Up: Move one cell up
            if (row > 0) {
              newPosition = { row: row - 1, column };
            }
          }
          break;

        case 'ArrowDown':
          if (isCtrlKey) {
            // Ctrl+Down: Jump to data boundary or bottom
            newPosition = findNextDataCell(currentPosition, 'down');
          } else {
            // Down: Move one cell down
            if (row < data.length - 1) {
              newPosition = { row: row + 1, column };
            }
          }
          break;

        case 'ArrowLeft':
          if (isCtrlKey) {
            // Ctrl+Left: Jump to data boundary or leftmost
            newPosition = findNextDataCell(currentPosition, 'left');
          } else {
            // Left: Move one cell left
            if (column > 0) {
              newPosition = { row, column: column - 1 };
            }
          }
          break;

        case 'ArrowRight':
          if (isCtrlKey) {
            // Ctrl+Right: Jump to data boundary or rightmost
            newPosition = findNextDataCell(currentPosition, 'right');
          } else {
            // Right: Move one cell right
            if (column < columns.length - 1) {
              newPosition = { row, column: column + 1 };
            }
          }
          break;

        // Smart Enter navigation
        case 'Enter':
          handleSmartEnter(extendSelection);
          break;

        // Smart Tab navigation
        case 'Tab':
          handleSmartTab(extendSelection, false);
          break;

        // Home/End navigation
        case 'Home':
          if (isCtrlKey) {
            // Ctrl+Home: Go to A1 (top-left)
            newPosition = { row: 0, column: 0 };
          } else {
            // Home: Go to beginning of row
            newPosition = { row, column: 0 };
          }
          break;

        case 'End':
          if (isCtrlKey) {
            // Ctrl+End: Go to last cell with data
            newPosition = { row: data.length - 1, column: columns.length - 1 };
          } else {
            // End: Go to end of row
            newPosition = { row, column: columns.length - 1 };
          }
          break;

        // Page navigation
        case 'PageUp':
          newPosition = { row: Math.max(0, row - 10), column };
          break;

        case 'PageDown':
          newPosition = { row: Math.min(data.length - 1, row + 10), column };
          break;

        // Edit mode
        case 'F2':
          if (onStartEdit) {
            onStartEdit();
          }
          break;

        // Delete content
        case 'Delete':
        case 'Backspace':
          // TODO: Implement delete cell content
          break;

        // Clipboard operations
        case 'c':
        case 'C':
          if (isCtrlKey && onCopy) {
            onCopy();
          } else {
            preventDefault = false;
          }
          break;

        case 'v':
        case 'V':
          if (isCtrlKey && onPaste) {
            onPaste();
          } else {
            preventDefault = false;
          }
          break;

        case 'x':
        case 'X':
          if (isCtrlKey && onCut) {
            onCut();
          } else {
            preventDefault = false;
          }
          break;

        // Select all
        case 'a':
        case 'A':
          if (isCtrlKey) {
            // Select entire dataset
            onPositionChange({ row: 0, column: 0 }, false);
            setTimeout(() => {
              onPositionChange(
                { row: data.length - 1, column: columns.length - 1 },
                true
              );
            }, 0);
          } else {
            preventDefault = false;
          }
          break;

        // Clear selection
        case 'Escape':
          if (onClearSelection) {
            onClearSelection();
          }
          break;

        // Direct cell editing (start typing)
        default:
          // If user types a regular character, start editing
          if (e.key.length === 1 && !isCtrlKey && !e.altKey && onStartEdit) {
            // Let the character through and start editing
            onStartEdit();
            preventDefault = false;
          } else {
            preventDefault = false;
          }
          break;
      }

      if (preventDefault) {
        e.preventDefault();
      }

      if (newPosition) {
        onPositionChange(newPosition, extendSelection);
      }
    },
    [
      disabled,
      currentPosition,
      data,
      columns,
      findNextDataCell,
      handleSmartEnter,
      handleSmartTab,
      onPositionChange,
      onStartEdit,
      onCopy,
      onPaste,
      onCut,
      onClearSelection,
    ]
  );

  useEffect(() => {
    if (disabled) return;

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [handleKeyDown, disabled]);

  return {
    findNextDataCell,
    handleSmartEnter,
    handleSmartTab,
  };
}
