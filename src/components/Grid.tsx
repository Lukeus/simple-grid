import React, { useMemo } from 'react';
import clsx from 'clsx';

import { GridProps, GridData } from '@/types';
import { createGridData } from '@/utils';
import { GridProvider } from './GridProvider';
import { GridHeader } from './GridHeader';
import { GridBody } from './GridBody';
import { GridSelection } from './GridSelection';

/**
 * Main Grid component - Award-winning Excel-like grid
 */
export function Grid({
  data,
  columns,
  width = '100%',
  height = 400,
  theme,
  config,
  className,
  style,
  eventHandlers,
}: GridProps) {
  // Convert raw data to grid format if needed
  const gridData = useMemo<GridData>(() => {
    // If data is already in grid format, use it as is
    if (data.length > 0 && 'cells' in data[0]) {
      return data as GridData;
    }
    
    // Convert from simple object array to grid format
    return createGridData(data as Record<string, any>[], columns);
  }, [data, columns]);

  const gridStyle: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    ...style,
  };

  return (
    <GridProvider
      initialData={gridData}
      columns={columns}
      theme={theme || {}}
      config={config || {}}
    >
      <div
        className={clsx('simple-grid', className)}
        style={gridStyle}
        data-testid="simple-grid"
      >
        <div className="simple-grid__container">
          <GridHeader />
          <GridBody eventHandlers={eventHandlers || {}} />
          <GridSelection />
        </div>
      </div>
    </GridProvider>
  );
}