import { useCallback, useMemo, useState } from 'react';
import {
  FilterState,
  FilterCondition,
  FilterOperator,
  GridData,
  GridColumn,
  CellValue,
} from '@/types';
import {
  dataProcessor,
  createDefaultFilterState,
  getAvailableOperators,
} from '@/utils/dataProcessor';

export interface UseFilterOptions {
  data: GridData;
  columns: GridColumn[];
  initialFilter?: FilterState;
  debounceDelay?: number;
  onFilterChange?: (filterState: FilterState) => void;
}

export interface UseFilterResult {
  filterState: FilterState;
  filteredData: GridData;
  filteredIndices: number[];
  visibleRowCount: number;
  addFilter: (condition: FilterCondition) => void;
  updateFilter: (
    columnId: string,
    operator: FilterOperator,
    value: CellValue,
    value2?: CellValue
  ) => void;
  removeFilter: (columnId: string) => void;
  clearFilters: () => void;
  setLogicalOperator: (operator: 'AND' | 'OR') => void;
  getColumnFilter: (columnId: string) => FilterCondition | undefined;
  isColumnFiltered: (columnId: string) => boolean;
  getAvailableOperatorsForColumn: (columnId: string) => FilterOperator[];
  hasActiveFilters: boolean;
}

export function useFilter({
  data,
  columns,
  initialFilter = createDefaultFilterState(),
  onFilterChange,
}: UseFilterOptions): UseFilterResult {
  const [filterState, setFilterState] = useState<FilterState>(initialFilter);

  // Create debounced processor for performance
  // const debouncedProcessor = useMemo(() => createDebouncedProcessor(debounceDelay), [debounceDelay]);

  // Memoized filtered data
  const filteredData = useMemo(() => {
    if (filterState.conditions.length === 0) return data;
    return dataProcessor.filter(data, filterState, columns);
  }, [data, filterState, columns]);

  // Memoized filtered indices (for virtual scrolling)
  const filteredIndices = useMemo(() => {
    return dataProcessor.getFilteredIndices(data, filterState, columns);
  }, [data, filterState, columns]);

  // Visible row count
  const visibleRowCount = useMemo(() => {
    return dataProcessor.getVisibleRowCount(data, filterState, columns);
  }, [data, filterState, columns]);

  // Check if there are active filters
  const hasActiveFilters = useMemo(() => {
    return filterState.conditions.length > 0;
  }, [filterState.conditions.length]);

  // Update internal state and notify parent
  const updateFilterState = useCallback(
    (newState: FilterState) => {
      setFilterState(newState);
      onFilterChange?.(newState);
    },
    [onFilterChange]
  );

  // Add a filter condition
  const addFilter = useCallback(
    (condition: FilterCondition) => {
      const newState: FilterState = {
        ...filterState,
        conditions: [...filterState.conditions, condition],
      };
      updateFilterState(newState);
    },
    [filterState, updateFilterState]
  );

  // Update or add filter for a column
  const updateFilter = useCallback(
    (
      columnId: string,
      operator: FilterOperator,
      value: CellValue,
      value2?: CellValue
    ) => {
      const condition: FilterCondition = {
        columnId,
        operator,
        value,
        value2,
      };

      const existingIndex = filterState.conditions.findIndex(
        c => c.columnId === columnId
      );
      let newConditions: FilterCondition[];

      if (existingIndex >= 0) {
        // Update existing condition
        newConditions = [...filterState.conditions];
        newConditions[existingIndex] = condition;
      } else {
        // Add new condition
        newConditions = [...filterState.conditions, condition];
      }

      const newState: FilterState = {
        ...filterState,
        conditions: newConditions,
      };

      updateFilterState(newState);
    },
    [filterState, updateFilterState]
  );

  // Remove filter for a column
  const removeFilter = useCallback(
    (columnId: string) => {
      const newConditions = filterState.conditions.filter(
        c => c.columnId !== columnId
      );
      const newState: FilterState = {
        ...filterState,
        conditions: newConditions,
      };
      updateFilterState(newState);
    },
    [filterState, updateFilterState]
  );

  // Clear all filters
  const clearFilters = useCallback(() => {
    updateFilterState(createDefaultFilterState());
  }, [updateFilterState]);

  // Set logical operator (AND/OR)
  const setLogicalOperator = useCallback(
    (operator: 'AND' | 'OR') => {
      const newState: FilterState = {
        ...filterState,
        logicalOperator: operator,
      };
      updateFilterState(newState);
    },
    [filterState, updateFilterState]
  );

  // Get filter condition for a column
  const getColumnFilter = useCallback(
    (columnId: string): FilterCondition | undefined => {
      return filterState.conditions.find(c => c.columnId === columnId);
    },
    [filterState.conditions]
  );

  // Check if column is filtered
  const isColumnFiltered = useCallback(
    (columnId: string): boolean => {
      return getColumnFilter(columnId) !== undefined;
    },
    [getColumnFilter]
  );

  // Get available operators for a column based on its type
  const getAvailableOperatorsForColumn = useCallback(
    (columnId: string): FilterOperator[] => {
      const column = columns.find(col => col.id === columnId);
      return getAvailableOperators(column?.type);
    },
    [columns]
  );

  return {
    filterState,
    filteredData,
    filteredIndices,
    visibleRowCount,
    addFilter,
    updateFilter,
    removeFilter,
    clearFilters,
    setLogicalOperator,
    getColumnFilter,
    isColumnFiltered,
    getAvailableOperatorsForColumn,
    hasActiveFilters,
  };
}
