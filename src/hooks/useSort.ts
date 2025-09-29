import { useCallback, useMemo } from 'react';
import { SortState, GridData, GridColumn } from '@/types';
import {
  dataProcessor,
  createSortState,
  mergeSortStates,
} from '@/utils/dataProcessor';

export interface UseSortOptions {
  data: GridData;
  columns: GridColumn[];
  initialSort?: SortState[];
  multiSort?: boolean;
  onSortChange?: (sortStates: SortState[]) => void;
}

export interface UseSortResult {
  sortStates: SortState[];
  sortedData: GridData;
  sortColumn: (columnId: string, direction?: 'asc' | 'desc' | null) => void;
  toggleSort: (columnId: string) => void;
  clearSort: (columnId?: string) => void;
  clearAllSorts: () => void;
  getSortState: (columnId: string) => SortState | undefined;
  getSortDirection: (columnId: string) => 'asc' | 'desc' | null;
  getSortPriority: (columnId: string) => number | null;
  isColumnSorted: (columnId: string) => boolean;
}

export function useSort({
  data,
  columns,
  initialSort = [],
  multiSort = false,
  onSortChange,
}: UseSortOptions): UseSortResult {
  const sortStates = initialSort;

  // Memoized sorted data
  const sortedData = useMemo(() => {
    if (sortStates.length === 0) return data;
    return dataProcessor.sort(data, sortStates, columns);
  }, [data, sortStates, columns]);

  // Sort a column with explicit direction
  const sortColumn = useCallback(
    (columnId: string, direction?: 'asc' | 'desc' | null) => {
      let newSortStates: SortState[];

      if (direction === null) {
        // Remove sort for this column
        newSortStates = sortStates.filter(state => state.columnId !== columnId);
      } else {
        // Determine direction if not provided
        const currentSort = sortStates.find(
          state => state.columnId === columnId
        );
        const finalDirection =
          direction || (currentSort?.direction === 'asc' ? 'desc' : 'asc');

        const newSortState = createSortState(columnId, finalDirection);
        newSortStates = mergeSortStates(sortStates, newSortState, multiSort);
      }

      onSortChange?.(newSortStates);
    },
    [sortStates, multiSort, onSortChange]
  );

  // Toggle sort for a column (asc -> desc -> none)
  const toggleSort = useCallback(
    (columnId: string) => {
      const currentSort = sortStates.find(state => state.columnId === columnId);

      let newDirection: 'asc' | 'desc' | null;
      if (!currentSort) {
        newDirection = 'asc';
      } else if (currentSort.direction === 'asc') {
        newDirection = 'desc';
      } else {
        newDirection = null; // Remove sort
      }

      sortColumn(columnId, newDirection);
    },
    [sortStates, sortColumn]
  );

  // Clear sort for specific column or all columns
  const clearSort = useCallback(
    (columnId?: string) => {
      if (columnId) {
        const newSortStates = sortStates.filter(
          state => state.columnId !== columnId
        );
        onSortChange?.(newSortStates);
      } else {
        onSortChange?.([]);
      }
    },
    [sortStates, onSortChange]
  );

  // Clear all sorts
  const clearAllSorts = useCallback(() => {
    onSortChange?.([]);
  }, [onSortChange]);

  // Get sort state for a column
  const getSortState = useCallback(
    (columnId: string) => {
      return sortStates.find(state => state.columnId === columnId);
    },
    [sortStates]
  );

  // Get sort direction for a column
  const getSortDirection = useCallback(
    (columnId: string): 'asc' | 'desc' | null => {
      const sortState = getSortState(columnId);
      return sortState?.direction || null;
    },
    [getSortState]
  );

  // Get sort priority for a column (for multi-sort)
  const getSortPriority = useCallback(
    (columnId: string): number | null => {
      const sortState = getSortState(columnId);
      return sortState?.priority ?? null;
    },
    [getSortState]
  );

  // Check if column is sorted
  const isColumnSorted = useCallback(
    (columnId: string): boolean => {
      return getSortState(columnId) !== undefined;
    },
    [getSortState]
  );

  return {
    sortStates,
    sortedData,
    sortColumn,
    toggleSort,
    clearSort,
    clearAllSorts,
    getSortState,
    getSortDirection,
    getSortPriority,
    isColumnSorted,
  };
}
