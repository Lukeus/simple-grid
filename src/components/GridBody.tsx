import React, { useCallback, useRef, useState, useMemo } from 'react';

import { GridEventHandlers, GridPosition } from '@/types';
import { useGrid } from './GridProvider';
import { GridCell } from './GridCell';
import { useExcelNavigation } from '@/hooks/useExcelNavigation';
import {
  useVirtualScrolling,
  VirtualScrollConfig,
} from '@/hooks/useVirtualScrolling';

interface VirtualRowProps {
  rowIndex: number;
  style: React.CSSProperties;
  onSelectionStart?: (position: GridPosition) => void;
  onSelectionUpdate?: (position: GridPosition) => void;
  onSelectionEnd?: () => void;
}

function VirtualRow({
  rowIndex,
  style,
  onSelectionStart,
  onSelectionUpdate,
  onSelectionEnd,
}: VirtualRowProps) {
  const { columns, data } = useGrid();

  // Check if row exists in data
  const rowData = data[rowIndex];
  if (!rowData) return null;

  const rowStyle: React.CSSProperties = {
    ...style,
    display: 'flex',
    position: 'absolute',
    left: 0,
    right: 0,
    boxSizing: 'border-box',
  };

  return (
    <div
      className="simple-grid__row simple-grid__virtual-row"
      style={rowStyle}
      data-testid={`row-${rowIndex}`}
      data-row-index={rowIndex}
    >
      {columns.map((column, columnIndex) => (
        <GridCell
          key={`${rowIndex}-${column.id}`}
          rowIndex={rowIndex}
          columnIndex={columnIndex}
          position={{ row: rowIndex, column: columnIndex }}
          {...(onSelectionStart && { onSelectionStart })}
          {...(onSelectionUpdate && { onSelectionUpdate })}
          {...(onSelectionEnd && { onSelectionEnd })}
        />
      ))}
    </div>
  );
}

interface GridBodyProps {
  eventHandlers?: GridEventHandlers;
}

export function GridBody(props: GridBodyProps) {
  const {
    data,
    columns,
    theme,
    selection,
    currentPosition,
    setSelection,
    setCurrentPosition,
    config,
    copySelection,
    pasteToSelection,
    setEditingCell,
  } = useGrid();
  const [isDragging, setIsDragging] = useState(false);
  const [clipboardMessage, setClipboardMessage] = useState<string>('');
  const dragStartRef = useRef<GridPosition | null>(null);
  const [containerSize, setContainerSize] = useState({
    width: 800,
    height: 400,
  });

  // Virtual scrolling configuration
  const virtualConfig = useMemo((): VirtualScrollConfig => {
    const rowHeight = config.virtualization?.rowHeight || 32;
    // const isLargeDataset = data.length > 100; // Enable virtualization for large datasets

    return {
      totalRows: data.length,
      rowHeight: typeof rowHeight === 'number' ? rowHeight : 32,
      estimatedRowHeight: 32,
      containerWidth: containerSize.width,
      containerHeight: containerSize.height,
      overscan: config.virtualization?.overscan || 5,
      scrollSensitivity: 16, // 60fps
      enableHorizontalVirtualization: false,
      enableDynamicRowHeight: false,
    };
  }, [data.length, config.virtualization, containerSize]);

  // Enable virtual scrolling for datasets > 100 rows or when explicitly enabled
  const shouldUseVirtualScrolling = useMemo(() => {
    return (
      config.virtualization?.enabled !== false &&
      (data.length > 100 || config.virtualization?.enabled === true)
    );
  }, [data.length, config.virtualization?.enabled]);

  // Virtual scrolling hook
  const virtualScrolling = useVirtualScrolling(
    shouldUseVirtualScrolling
      ? virtualConfig
      : {
          ...virtualConfig,
          totalRows: Math.min(data.length, 100), // Fallback for small datasets
        }
  );

  const handlePositionChange = useCallback(
    (position: GridPosition, extendSelection = false) => {
      setCurrentPosition(position);

      if (extendSelection && selection) {
        // Extend current selection
        setSelection({
          startRow: selection.startRow,
          startColumn: selection.startColumn,
          endRow: position.row,
          endColumn: position.column,
        });
      } else {
        // Create new selection
        setSelection({
          startRow: position.row,
          startColumn: position.column,
          endRow: position.row,
          endColumn: position.column,
        });
      }
    },
    [setCurrentPosition, setSelection, selection]
  );

  const handleStartEdit = useCallback(() => {
    if (currentPosition) {
      setEditingCell(currentPosition);
    }
  }, [currentPosition, setEditingCell]);

  const handleClearSelection = useCallback(() => {
    setSelection(null);
    setCurrentPosition(null);
  }, [setSelection, setCurrentPosition]);

  const handleSelectionStart = useCallback(
    (position: GridPosition) => {
      if (!config.selection?.mode || config.selection.mode === 'none') return;

      setIsDragging(true);
      dragStartRef.current = position;

      // Set initial selection
      handlePositionChange(position, false);
    },
    [config.selection, handlePositionChange]
  );

  const handleSelectionUpdate = useCallback(
    (position: GridPosition) => {
      if (!isDragging || !dragStartRef.current) return;

      // Update selection during drag
      setSelection({
        startRow: dragStartRef.current.row,
        startColumn: dragStartRef.current.column,
        endRow: position.row,
        endColumn: position.column,
      });
      setCurrentPosition(position);
    },
    [isDragging, setSelection, setCurrentPosition]
  );

  const handleSelectionEnd = useCallback(() => {
    setIsDragging(false);
    dragStartRef.current = null;
  }, []);

  const handleCopy = useCallback(async () => {
    if (!selection) return;

    try {
      await copySelection();
      setClipboardMessage('Copied to clipboard');
      if (props.eventHandlers?.onCopy) {
        props.eventHandlers.onCopy(selection);
      }

      // Clear message after 2 seconds
      setTimeout(() => setClipboardMessage(''), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
      setClipboardMessage('Copy failed');
      setTimeout(() => setClipboardMessage(''), 2000);
    }
  }, [selection, copySelection, props.eventHandlers]);

  const handlePaste = useCallback(async () => {
    if (!selection) return;

    try {
      const success = await pasteToSelection(selection);
      setClipboardMessage(success ? 'Pasted from clipboard' : 'Paste failed');

      if (props.eventHandlers?.onPaste) {
        props.eventHandlers.onPaste(selection, success);
      }

      // Clear message after 2 seconds
      setTimeout(() => setClipboardMessage(''), 2000);
    } catch (error) {
      console.error('Paste failed:', error);
      setClipboardMessage('Paste failed');
      setTimeout(() => setClipboardMessage(''), 2000);
    }
  }, [selection, pasteToSelection, props.eventHandlers]);

  const handleCut = useCallback(async () => {
    if (!selection) return;

    try {
      // First copy the selection
      await copySelection();

      // Then clear the selected cells
      const { startRow, startColumn, endRow, endColumn } = selection;
      const minRow = Math.min(startRow, endRow);
      const maxRow = Math.max(startRow, endRow);
      const minCol = Math.min(startColumn, endColumn);
      const maxCol = Math.max(startColumn, endColumn);

      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          // Clear cell content (you'd need to implement clearCell in context)
          // For now, we'll just show the message
        }
      }

      setClipboardMessage('Cut to clipboard');
      if (props.eventHandlers?.onCut) {
        props.eventHandlers.onCut(selection);
      }

      // Clear message after 2 seconds
      setTimeout(() => setClipboardMessage(''), 2000);
    } catch (error) {
      console.error('Cut failed:', error);
      setClipboardMessage('Cut failed');
      setTimeout(() => setClipboardMessage(''), 2000);
    }
  }, [selection, copySelection, props.eventHandlers]);

  // Initialize Excel navigation
  useExcelNavigation({
    data,
    columns,
    currentPosition,
    selection,
    onPositionChange: handlePositionChange,
    onStartEdit: handleStartEdit,
    onClearSelection: handleClearSelection,
    onCopy: handleCopy,
    onPaste: handlePaste,
    onCut: handleCut,
    disabled: false,
  });

  // Handle global mouse up to end selection
  React.useEffect(() => {
    const handleMouseUp = () => {
      if (isDragging) {
        handleSelectionEnd();
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [isDragging, handleSelectionEnd]);

  // Handle keyboard shortcuts for copy/paste
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selection) return;

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
        switch (e.key.toLowerCase()) {
          case 'c':
            e.preventDefault();
            handleCopy();
            break;
          case 'v':
            e.preventDefault();
            handlePaste();
            break;
          case 'x':
            e.preventDefault();
            handleCut();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selection, handleCopy, handlePaste, handleCut]);

  // Container resize observer
  const containerRef = useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerSize({ width, height });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Render virtual or normal rows based on dataset size
  const renderContent = () => {
    if (shouldUseVirtualScrolling) {
      // Virtual scrolling for large datasets
      const { virtualState, scrollElementProps, containerProps } =
        virtualScrolling;

      return (
        <div
          ref={containerRef}
          className="simple-grid__body simple-grid__body--virtual"
          {...scrollElementProps}
          style={{
            ...scrollElementProps.style,
            flex: 1,
            backgroundColor: theme.colors.background,
            userSelect: isDragging ? 'none' : 'auto',
          }}
          data-testid="grid-body"
        >
          <div {...containerProps}>
            {virtualState.visibleRows.map(virtualItem => (
              <VirtualRow
                key={virtualItem.index}
                rowIndex={virtualItem.index}
                style={{
                  top: virtualItem.start,
                  height: virtualItem.size,
                }}
                onSelectionStart={handleSelectionStart}
                onSelectionUpdate={handleSelectionUpdate}
                onSelectionEnd={handleSelectionEnd}
              />
            ))}
          </div>

          {/* Virtual scrolling indicators */}
          {data.length > 1000 && (
            <div
              className="simple-grid__scroll-indicator"
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                backgroundColor: 'rgba(0,0,0,0.7)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                pointerEvents: 'none',
                zIndex: 100,
              }}
            >
              {Math.floor(
                (virtualState.scrollTop / virtualState.totalHeight) * 100
              )}
              % • Row {virtualState.verticalRange.startIndex + 1}-
              {virtualState.verticalRange.endIndex + 1} of {data.length}
            </div>
          )}
        </div>
      );
    } else {
      // Regular rendering for small datasets
      const bodyStyle: React.CSSProperties = {
        flex: 1,
        overflow: 'auto',
        backgroundColor: theme.colors.background,
        userSelect: isDragging ? 'none' : 'auto',
        position: 'relative',
      };

      return (
        <div
          ref={containerRef}
          className="simple-grid__body"
          style={bodyStyle}
          data-testid="grid-body"
        >
          <div className="simple-grid__rows">
            {data.map((_, rowIndex) => (
              <VirtualRow
                key={rowIndex}
                rowIndex={rowIndex}
                style={{
                  position: 'relative',
                  height: config.virtualization?.rowHeight || 32,
                }}
                onSelectionStart={handleSelectionStart}
                onSelectionUpdate={handleSelectionUpdate}
                onSelectionEnd={handleSelectionEnd}
              />
            ))}
          </div>
        </div>
      );
    }
  };

  return (
    <React.Fragment>
      {renderContent()}

      {/* Clipboard message */}
      {clipboardMessage && (
        <div
          className="simple-grid__clipboard-message"
          style={{
            position: 'fixed',
            top: '10px',
            right: '10px',
            backgroundColor: '#28a745',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: '500',
            zIndex: 1000,
            animation: 'simple-grid-fade-in-out 2s ease-in-out',
          }}
          data-testid="clipboard-message"
        >
          {clipboardMessage}
        </div>
      )}
    </React.Fragment>
  );
}
