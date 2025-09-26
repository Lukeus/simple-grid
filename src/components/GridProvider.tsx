import React, { createContext, useContext, useReducer, useMemo } from 'react';

import {
  GridContextValue,
  GridData,
  GridColumn,
  GridSelection,
  GridPosition,
  GridCell,
  GridTheme,
  GridConfig,
} from '@/types';
import { deepMerge } from '@/utils';

// Default theme
const defaultTheme: GridTheme = {
  colors: {
    background: '#ffffff',
    headerBackground: '#f5f5f5',
    borderColor: '#d0d7de',
    selectedBackground: '#0969da20',
    selectedBorder: '#0969da',
    hoverBackground: '#f6f8fa',
    textColor: '#24292f',
    headerTextColor: '#24292f',
  },
  spacing: {
    cellPadding: '8px 12px',
    headerPadding: '8px 12px',
  },
  borders: {
    cell: '1px solid #d0d7de',
    header: '1px solid #d0d7de',
    selected: '2px solid #0969da',
  },
  fonts: {
    family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    size: '14px',
    weight: '400',
  },
};

// Default configuration
const defaultConfig: GridConfig = {
  virtualization: {
    enabled: true,
    rowHeight: 32,
    overscan: 5,
  },
  selection: {
    mode: 'range',
    showBorder: true,
  },
  editing: {
    enabled: true,
    mode: 'doubleClick',
  },
  sorting: {
    enabled: true,
    multiple: false,
  },
  filtering: {
    enabled: true,
    mode: 'header',
  },
  resizing: {
    columns: true,
    rows: false,
  },
  keyboard: {
    navigation: true,
    editing: true,
  },
};

// Action types
type GridAction =
  | { type: 'SET_DATA'; payload: GridData }
  | { type: 'SET_SELECTION'; payload: GridSelection | null }
  | { type: 'SET_EDITING_CELL'; payload: GridPosition | null }
  | { type: 'UPDATE_CELL'; payload: { position: GridPosition; updates: Partial<GridCell> } }
  | { type: 'UPDATE_COLUMN'; payload: { columnId: string; updates: Partial<GridColumn> } };

// State type
interface GridState {
  data: GridData;
  selection: GridSelection | null;
  editingCell: GridPosition | null;
}

// Reducer
function gridReducer(state: GridState, action: GridAction): GridState {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, data: action.payload };
    
    case 'SET_SELECTION':
      return { ...state, selection: action.payload };
    
    case 'SET_EDITING_CELL':
      return { ...state, editingCell: action.payload };
    
    case 'UPDATE_CELL': {
      const { position, updates } = action.payload;
      const newData = [...state.data];
      const row = newData[position.row];
      if (row) {
        const columnId = Object.keys(row.cells)[position.column];
        if (columnId) {
          row.cells[columnId] = { ...row.cells[columnId], ...updates };
        }
      }
      return { ...state, data: newData };
    }
    
    case 'UPDATE_COLUMN':
      // Column updates would be handled by parent component
      return state;
    
    default:
      return state;
  }
}

// Context
const GridContext = createContext<GridContextValue | null>(null);

// Provider props
interface GridProviderProps {
  children: React.ReactNode;
  initialData: GridData;
  columns: GridColumn[];
  theme?: Partial<GridTheme>;
  config?: Partial<GridConfig>;
}

// Provider component
export function GridProvider({
  children,
  initialData,
  columns,
  theme = {},
  config = {},
}: GridProviderProps) {
  const [state, dispatch] = useReducer(gridReducer, {
    data: initialData,
    selection: null,
    editingCell: null,
  });

  const mergedTheme = useMemo(() => deepMerge(defaultTheme, theme), [theme]);
  const mergedConfig = useMemo(() => deepMerge(defaultConfig, config), [config]);

  const contextValue: GridContextValue = useMemo(
    () => ({
      data: state.data,
      columns,
      selection: state.selection,
      editingCell: state.editingCell,
      theme: mergedTheme,
      config: mergedConfig,
      setData: (data: GridData) => {
        dispatch({ type: 'SET_DATA', payload: data });
      },
      setSelection: (selection: GridSelection | null) => {
        dispatch({ type: 'SET_SELECTION', payload: selection });
      },
      setEditingCell: (position: GridPosition | null) => {
        dispatch({ type: 'SET_EDITING_CELL', payload: position });
      },
      updateCell: (position: GridPosition, updates: Partial<GridCell>) => {
        dispatch({ type: 'UPDATE_CELL', payload: { position, updates } });
      },
      updateColumn: (columnId: string, updates: Partial<GridColumn>) => {
        dispatch({ type: 'UPDATE_COLUMN', payload: { columnId, updates } });
      },
    }),
    [state, columns, mergedTheme, mergedConfig]
  );

  return (
    <GridContext.Provider value={contextValue}>
      {children}
    </GridContext.Provider>
  );
}

// Hook to use grid context
export function useGrid(): GridContextValue {
  const context = useContext(GridContext);
  if (!context) {
    throw new Error('useGrid must be used within a GridProvider');
  }
  return context;
}