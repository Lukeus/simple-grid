import { useState, useEffect, useCallback, useRef } from 'react';

import {
  GridSelection,
  GridPosition,
  VirtualRange,
  VirtualItem,
  GridData,
  GridColumn,
} from '@/types';

/**
 * Hook for managing grid virtualization
 */
export function useGridVirtualization(
  totalRows: number,
  rowHeight: number = 32,
  containerHeight: number = 400,
  overscan: number = 5
) {
  const [scrollTop, setScrollTop] = useState(0);
  const [virtualRange, setVirtualRange] = useState<VirtualRange>({
    start: 0,
    end: Math.min(Math.ceil(containerHeight / rowHeight) + overscan, totalRows),
    overscan,
  });

  const virtualItems: VirtualItem[] = [];
  for (let i = virtualRange.start; i < virtualRange.end; i++) {
    virtualItems.push({
      index: i,
      start: i * rowHeight,
      end: (i + 1) * rowHeight,
      size: rowHeight,
    });
  }

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const scrollTop = e.currentTarget.scrollTop;
      setScrollTop(scrollTop);

      const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
      const visibleCount = Math.ceil(containerHeight / rowHeight);
      const end = Math.min(totalRows, start + visibleCount + overscan * 2);

      setVirtualRange({ start, end, overscan });
    },
    [totalRows, rowHeight, containerHeight, overscan]
  );

  return {
    virtualItems,
    virtualRange,
    scrollTop,
    totalHeight: totalRows * rowHeight,
    handleScroll,
  };
}

/**
 * Hook for managing grid selection
 */
export function useGridSelection(
  _totalRows: number,
  _totalColumns: number,
  selectionMode: 'none' | 'single' | 'multiple' | 'range' = 'range'
) {
  const [selection, setSelection] = useState<GridSelection | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const startPosition = useRef<GridPosition | null>(null);

  const startSelection = useCallback(
    (position: GridPosition) => {
      if (selectionMode === 'none') return;

      startPosition.current = position;
      setIsSelecting(true);
      setSelection({
        startRow: position.row,
        startColumn: position.column,
        endRow: position.row,
        endColumn: position.column,
      });
    },
    [selectionMode]
  );

  const updateSelection = useCallback(
    (position: GridPosition) => {
      if (!isSelecting || !startPosition.current || selectionMode !== 'range')
        return;

      setSelection({
        startRow: startPosition.current.row,
        startColumn: startPosition.current.column,
        endRow: position.row,
        endColumn: position.column,
      });
    },
    [isSelecting, selectionMode]
  );

  const endSelection = useCallback(() => {
    setIsSelecting(false);
    startPosition.current = null;
  }, []);

  const clearSelection = useCallback(() => {
    setSelection(null);
    setIsSelecting(false);
    startPosition.current = null;
  }, []);

  const isPositionSelected = useCallback(
    (position: GridPosition): boolean => {
      if (!selection) return false;

      return (
        position.row >= Math.min(selection.startRow, selection.endRow) &&
        position.row <= Math.max(selection.startRow, selection.endRow) &&
        position.column >=
          Math.min(selection.startColumn, selection.endColumn) &&
        position.column <= Math.max(selection.startColumn, selection.endColumn)
      );
    },
    [selection]
  );

  return {
    selection,
    isSelecting,
    startSelection,
    updateSelection,
    endSelection,
    clearSelection,
    isPositionSelected,
  };
}

/**
 * Hook for keyboard navigation with selection support
 */
export function useGridKeyboard(
  data: GridData,
  columns: GridColumn[],
  currentPosition: GridPosition | null,
  selection: any,
  onPositionChange: (position: GridPosition, extendSelection?: boolean) => void,
  onStartEdit?: () => void,
  onClearSelection?: () => void,
  onCopy?: () => void,
  onPaste?: () => void,
  onCut?: () => void
) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!currentPosition) return;

      const { row, column } = currentPosition;
      let newPosition: GridPosition | null = null;
      const extendSelection = e.shiftKey;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          if (row > 0) {
            newPosition = { row: row - 1, column };
          }
          break;

        case 'ArrowDown':
          e.preventDefault();
          if (row < data.length - 1) {
            newPosition = { row: row + 1, column };
          }
          break;

        case 'ArrowLeft':
          e.preventDefault();
          if (column > 0) {
            newPosition = { row, column: column - 1 };
          }
          break;

        case 'ArrowRight':
          e.preventDefault();
          if (column < columns.length - 1) {
            newPosition = { row, column: column + 1 };
          }
          break;

        case 'Tab':
          e.preventDefault();
          if (e.shiftKey) {
            // Move to previous cell
            if (column > 0) {
              newPosition = { row, column: column - 1 };
            } else if (row > 0) {
              newPosition = { row: row - 1, column: columns.length - 1 };
            }
          } else {
            // Move to next cell
            if (column < columns.length - 1) {
              newPosition = { row, column: column + 1 };
            } else if (row < data.length - 1) {
              newPosition = { row: row + 1, column: 0 };
            }
          }
          break;

        case 'Enter':
          e.preventDefault();
          if (onStartEdit) {
            onStartEdit();
          }
          break;

        case 'F2':
          e.preventDefault();
          if (onStartEdit) {
            onStartEdit();
          }
          break;

        case 'Home':
          e.preventDefault();
          if (e.ctrlKey) {
            newPosition = { row: 0, column: 0 };
          } else {
            newPosition = { row, column: 0 };
          }
          break;

        case 'End':
          e.preventDefault();
          if (e.ctrlKey) {
            newPosition = { row: data.length - 1, column: columns.length - 1 };
          } else {
            newPosition = { row, column: columns.length - 1 };
          }
          break;

        case 'PageUp':
          e.preventDefault();
          newPosition = { row: Math.max(0, row - 10), column }; // Move up 10 rows
          break;

        case 'PageDown':
          e.preventDefault();
          newPosition = { row: Math.min(data.length - 1, row + 10), column }; // Move down 10 rows
          break;

        case 'Escape':
          e.preventDefault();
          if (onClearSelection) {
            onClearSelection();
          }
          break;

        case 'a':
        case 'A':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Select all - create selection from (0,0) to (maxRow, maxCol)
            const selectAllPosition = {
              row: data.length - 1,
              column: columns.length - 1,
            };
            onPositionChange({ row: 0, column: 0 }, false);
            setTimeout(() => onPositionChange(selectAllPosition, true), 0);
            return;
          }
          break;

        case 'c':
        case 'C':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (onCopy && selection) {
              onCopy();
            }
            return;
          }
          break;

        case 'v':
        case 'V':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (onPaste && selection) {
              onPaste();
            }
            return;
          }
          break;

        case 'x':
        case 'X':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (onCut && selection) {
              onCut();
            }
            return;
          }
          break;
      }

      if (newPosition) {
        onPositionChange(newPosition, extendSelection);
      }
    },
    [
      currentPosition,
      data,
      columns,
      selection,
      onPositionChange,
      onStartEdit,
      onClearSelection,
      onCopy,
      onPaste,
      onCut,
    ]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { handleKeyDown };
}

/**
 * Hook for column resizing
 */
export function useGridResize() {
  const [isResizing, setIsResizing] = useState(false);
  const [resizingColumn, setResizingColumn] = useState<string | null>(null);
  const resizeData = useRef<{
    startX: number;
    startWidth: number;
    columnId: string;
  } | null>(null);

  const startResize = useCallback(
    (
      columnId: string,
      startX: number,
      startWidth: number,
      onResize: (columnId: string, newWidth: number) => void
    ) => {
      setIsResizing(true);
      setResizingColumn(columnId);
      resizeData.current = { startX, startWidth, columnId };

      const handleMouseMove = (e: MouseEvent) => {
        if (!resizeData.current) return;

        const deltaX = e.clientX - resizeData.current.startX;
        const newWidth = Math.max(50, resizeData.current.startWidth + deltaX);

        onResize(columnId, newWidth);
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        setResizingColumn(null);
        resizeData.current = null;

        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    []
  );

  return {
    isResizing,
    resizingColumn,
    startResize,
  };
}

// Re-export Excel navigation hook
export { useExcelNavigation } from './useExcelNavigation';

// Re-export virtual scrolling hook
export { useVirtualScrolling } from './useVirtualScrolling';
export type {
  VirtualScrollConfig,
  VirtualScrollState,
  VirtualItem,
  VirtualRange,
} from './useVirtualScrolling';

// Re-export filter and sort hooks
export { useSort } from './useSort';
export type { UseSortOptions, UseSortResult } from './useSort';

export { useFilter } from './useFilter';
export type { UseFilterOptions, UseFilterResult } from './useFilter';
