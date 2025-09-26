import React from 'react';
import { useGrid } from './GridProvider';

export function GridSelection() {
  const { selection, theme, config } = useGrid();

  if (!selection || !config.selection?.showBorder) {
    return null;
  }

  // For now, we'll render a simple overlay
  // In a full implementation, this would calculate exact pixel positions
  const selectionStyle: React.CSSProperties = {
    position: 'absolute',
    pointerEvents: 'none',
    border: theme.borders.selected,
    backgroundColor: 'transparent',
    zIndex: 10,
    // TODO: Calculate actual position based on selection coordinates
    display: 'none', // Hide for now until we implement proper positioning
  };

  return (
    <div 
      className="simple-grid__selection"
      style={selectionStyle}
      data-testid="grid-selection"
    />
  );
}