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
  CellValue,
  SortState,
  FilterState,
  FilterCondition,
} from '@/types';
import { dataProcessor, createDefaultFilterState } from '@/utils/dataProcessor';
import { deepMerge, validateCellValue, convertCellValue } from '@/utils';
import {
  copyToClipboard,
  readFromClipboard,
  validatePasteArea,
  applyPasteData,
} from '@/utils/clipboard';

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
  | { type: 'SET_COPIED_SELECTION'; payload: GridSelection | null }
  | { type: 'SET_CURRENT_POSITION'; payload: GridPosition | null }
  | { type: 'SET_SORT_STATE'; payload: SortState[] }
  | { type: 'SET_FILTER_STATE'; payload: FilterState }
  | {
      type: 'ADD_SORT';
      payload: { columnId: string; direction: 'asc' | 'desc' };
    }
  | { type: 'REMOVE_SORT'; payload: string }
  | { type: 'CLEAR_SORT' }
  | { type: 'ADD_FILTER'; payload: FilterCondition }
  | { type: 'REMOVE_FILTER'; payload: string }
  | { type: 'CLEAR_FILTERS' }
  | {
      type: 'UPDATE_CELL';
      payload: { position: GridPosition; updates: Partial<GridCell> };
    }
  | {
      type: 'UPDATE_COLUMN';
      payload: { columnId: string; updates: Partial<GridColumn> };
    };

// State type
interface GridState {
  data: GridData;
  filteredData: GridData;
  selection: GridSelection | null;
  editingCell: GridPosition | null;
  copiedSelection: GridSelection | null;
  currentPosition: GridPosition | null;
  sortState: SortState[];
  filterState: FilterState;
}

// Helper function to process data with current filters and sorting
function processData(
  data: GridData,
  sortState: SortState[],
  filterState: FilterState,
  columns: GridColumn[]
): GridData {
  let processedData = data;

  // Apply filters first
  if (filterState.conditions.length > 0) {
    processedData = dataProcessor.filter(processedData, filterState, columns);
  }

  // Then apply sorting
  if (sortState.length > 0) {
    processedData = dataProcessor.sort(processedData, sortState, columns);
  }

  return processedData;
}

// Reducer
function gridReducer(
  state: GridState,
  action: GridAction,
  columns: GridColumn[] = []
): GridState {
  const updateFilteredData = (newState: Partial<GridState>): GridState => {
    const updatedState = { ...state, ...newState };
    const filteredData = processData(
      updatedState.data,
      updatedState.sortState,
      updatedState.filterState,
      columns
    );
    return { ...updatedState, filteredData };
  };

  switch (action.type) {
    case 'SET_DATA':
      return updateFilteredData({ data: action.payload });

    case 'SET_SELECTION':
      return { ...state, selection: action.payload };

    case 'SET_EDITING_CELL':
      return { ...state, editingCell: action.payload };

    case 'SET_COPIED_SELECTION':
      return { ...state, copiedSelection: action.payload };

    case 'SET_CURRENT_POSITION':
      return { ...state, currentPosition: action.payload };

    case 'SET_SORT_STATE':
      return updateFilteredData({ sortState: action.payload });

    case 'SET_FILTER_STATE':
      return updateFilteredData({ filterState: action.payload });

    case 'ADD_SORT': {
      const { columnId, direction } = action.payload;
      const existingIndex = state.sortState.findIndex(
        s => s.columnId === columnId
      );
      let newSortState: SortState[];

      if (existingIndex >= 0) {
        // Update existing sort
        newSortState = [...state.sortState];
        newSortState[existingIndex] = {
          ...newSortState[existingIndex],
          direction,
        };
      } else {
        // Add new sort
        const newSort: SortState = {
          columnId,
          direction,
          priority: state.sortState.length,
        };
        newSortState = [...state.sortState, newSort];
      }

      return updateFilteredData({ sortState: newSortState });
    }

    case 'REMOVE_SORT': {
      const columnId = action.payload;
      const newSortState = state.sortState
        .filter(s => s.columnId !== columnId)
        .map((s, index) => ({ ...s, priority: index })); // Reindex priorities
      return updateFilteredData({ sortState: newSortState });
    }

    case 'CLEAR_SORT':
      return updateFilteredData({ sortState: [] });

    case 'ADD_FILTER': {
      const condition = action.payload;
      const existingIndex = state.filterState.conditions.findIndex(
        c => c.columnId === condition.columnId
      );
      let newConditions: FilterCondition[];

      if (existingIndex >= 0) {
        // Update existing condition
        newConditions = [...state.filterState.conditions];
        newConditions[existingIndex] = condition;
      } else {
        // Add new condition
        newConditions = [...state.filterState.conditions, condition];
      }

      const newFilterState: FilterState = {
        ...state.filterState,
        conditions: newConditions,
      };

      return updateFilteredData({ filterState: newFilterState });
    }

    case 'REMOVE_FILTER': {
      const columnId = action.payload;
      const newConditions = state.filterState.conditions.filter(
        c => c.columnId !== columnId
      );
      const newFilterState: FilterState = {
        ...state.filterState,
        conditions: newConditions,
      };
      return updateFilteredData({ filterState: newFilterState });
    }

    case 'CLEAR_FILTERS': {
      return updateFilteredData({ filterState: createDefaultFilterState() });
    }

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
      return updateFilteredData({ data: newData });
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
  const initialState: GridState = {
    data: initialData,
    filteredData: initialData, // Initially same as data
    selection: null,
    editingCell: null,
    copiedSelection: null,
    currentPosition: null,
    sortState: [],
    filterState: createDefaultFilterState(),
  };

  const [state, dispatch] = useReducer(
    (state: GridState, action: GridAction) =>
      gridReducer(state, action, columns),
    initialState
  );

  const mergedTheme = useMemo(() => deepMerge(defaultTheme, theme), [theme]);
  const mergedConfig = useMemo(
    () => deepMerge(defaultConfig, config),
    [config]
  );

  const contextValue: GridContextValue = useMemo(
    () => ({
      data: state.data,
      filteredData: state.filteredData,
      columns,
      selection: state.selection,
      editingCell: state.editingCell,
      copiedSelection: state.copiedSelection,
      currentPosition: state.currentPosition,
      sortState: state.sortState,
      filterState: state.filterState,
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
      setCopiedSelection: (selection: GridSelection | null) => {
        dispatch({ type: 'SET_COPIED_SELECTION', payload: selection });
      },
      setCurrentPosition: (position: GridPosition | null) => {
        dispatch({ type: 'SET_CURRENT_POSITION', payload: position });
      },
      setSortState: (sortState: SortState[]) => {
        dispatch({ type: 'SET_SORT_STATE', payload: sortState });
      },
      setFilterState: (filterState: FilterState) => {
        dispatch({ type: 'SET_FILTER_STATE', payload: filterState });
      },
      addSort: (columnId: string, direction: 'asc' | 'desc') => {
        dispatch({ type: 'ADD_SORT', payload: { columnId, direction } });
      },
      removeSort: (columnId: string) => {
        dispatch({ type: 'REMOVE_SORT', payload: columnId });
      },
      clearSort: () => {
        dispatch({ type: 'CLEAR_SORT' });
      },
      addFilter: (condition: FilterCondition) => {
        dispatch({ type: 'ADD_FILTER', payload: condition });
      },
      removeFilter: (columnId: string) => {
        dispatch({ type: 'REMOVE_FILTER', payload: columnId });
      },
      clearFilters: () => {
        dispatch({ type: 'CLEAR_FILTERS' });
      },
      updateCell: (position: GridPosition, updates: Partial<GridCell>) => {
        dispatch({ type: 'UPDATE_CELL', payload: { position, updates } });
      },
      updateColumn: (columnId: string, updates: Partial<GridColumn>) => {
        dispatch({ type: 'UPDATE_COLUMN', payload: { columnId, updates } });
      },
      copySelection: async () => {
        if (!state.selection) return null;

        try {
          const clipboardData = await copyToClipboard(
            state.data,
            columns,
            state.selection
          );
          dispatch({ type: 'SET_COPIED_SELECTION', payload: state.selection });
          return clipboardData;
        } catch (error) {
          console.error('Failed to copy selection:', error);
          return null;
        }
      },
      pasteToSelection: async (targetSelection?: GridSelection) => {
        const target = targetSelection || state.selection;
        if (!target) return false;

        try {
          const { data: pasteData } = await readFromClipboard();

          const validation = validatePasteArea(
            pasteData,
            target,
            state.data,
            columns
          );

          if (!validation.isValid) {
            console.warn('Paste validation failed:', validation.errors);
            return false;
          }

          const newSelection = applyPasteData(
            pasteData,
            target,
            state.data,
            columns,
            (row: number, col: number, value: CellValue) => {
              const column = columns[col];
              if (!column) return;

              // Validate and convert value
              const convertedValue = convertCellValue(value, column.type);
              const validationError = validateCellValue(convertedValue, column);

              const cellUpdates: Partial<GridCell> = {
                value: convertedValue,
              };

              if (validationError) {
                cellUpdates.error = validationError;
              }

              dispatch({
                type: 'UPDATE_CELL',
                payload: {
                  position: { row, column: col },
                  updates: cellUpdates,
                },
              });
            }
          );

          dispatch({ type: 'SET_SELECTION', payload: newSelection });
          return true;
        } catch (error) {
          console.error('Failed to paste:', error);
          return false;
        }
      },
    }),
    [state, columns, mergedTheme, mergedConfig]
  );

  return (
    <GridContext.Provider value={contextValue}>{children}</GridContext.Provider>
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
