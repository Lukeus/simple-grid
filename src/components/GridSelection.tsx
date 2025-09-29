import React, { useCallback, useEffect, useState } from 'react';
import { useGrid } from './GridProvider';

interface SelectionOverlayProps {
  startRow: number;
  startColumn: number;
  endRow: number;
  endColumn: number;
  type?: 'selection' | 'copied';
}

function SelectionOverlay({
  startRow,
  startColumn,
  endRow,
  endColumn,
  type = 'selection',
}: SelectionOverlayProps) {
  const { columns, theme } = useGrid();
  const [overlayStyle, setOverlayStyle] = useState<React.CSSProperties>({});

  const calculateOverlayPosition = useCallback(() => {
    // Calculate the actual pixel positions based on cell coordinates
    const minRow = Math.min(startRow, endRow);
    const maxRow = Math.max(startRow, endRow);
    const minCol = Math.min(startColumn, endColumn);
    const maxCol = Math.max(startColumn, endColumn);

    // Calculate left position based on column widths
    let left = 0;
    for (let i = 0; i < minCol; i++) {
      left += columns[i]?.width || 100;
    }

    // Calculate width based on selected columns
    let width = 0;
    for (let i = minCol; i <= maxCol; i++) {
      width += columns[i]?.width || 100;
    }

    // Calculate top and height (assuming 32px row height)
    const rowHeight = 32;
    const top = minRow * rowHeight;
    const height = (maxRow - minRow + 1) * rowHeight;

    const baseStyle = {
      position: 'absolute' as const,
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
      pointerEvents: 'none' as const,
      boxSizing: 'border-box' as const,
    };

    if (type === 'copied') {
      return {
        ...baseStyle,
        border: '2px dashed #28a745',
        backgroundColor: 'transparent',
        zIndex: 0,
        animation: 'simple-grid-copied-pulse 1s ease-in-out infinite',
      };
    }

    return {
      ...baseStyle,
      border: theme.borders.selected,
      backgroundColor: theme.colors.selectedBackground,
      zIndex: 1,
    };
  }, [startRow, startColumn, endRow, endColumn, columns, theme]);

  useEffect(() => {
    setOverlayStyle(calculateOverlayPosition());
  }, [calculateOverlayPosition]);

  return (
    <div
      className="simple-grid__selection-overlay"
      style={overlayStyle}
      data-testid="selection-overlay"
    />
  );
}

export function GridSelection() {
  const { selection, copiedSelection, config } = useGrid();

  if (!config.selection?.showBorder || config.selection.mode === 'none') {
    return null;
  }

  return (
    <div className="simple-grid__selection" data-testid="grid-selection">
      {/* Current selection overlay */}
      {selection && (
        <SelectionOverlay
          startRow={selection.startRow}
          startColumn={selection.startColumn}
          endRow={selection.endRow}
          endColumn={selection.endColumn}
          type="selection"
        />
      )}

      {/* Copied selection overlay */}
      {copiedSelection && (
        <SelectionOverlay
          startRow={copiedSelection.startRow}
          startColumn={copiedSelection.startColumn}
          endRow={copiedSelection.endRow}
          endColumn={copiedSelection.endColumn}
          type="copied"
        />
      )}
    </div>
  );
}
