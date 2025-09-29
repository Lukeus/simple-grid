import {
  GridData,
  GridColumn,
  SortState,
  FilterState,
  FilterCondition,
  FilterOperator,
  CellValue,
  DataProcessor,
} from '@/types';

// Comparison function for different data types
function compareValues(a: CellValue, b: CellValue, dataType?: string): number {
  // Handle null/undefined values
  if (a === null || a === undefined)
    return b === null || b === undefined ? 0 : -1;
  if (b === null || b === undefined) return 1;

  // Type-specific comparisons
  switch (dataType) {
    case 'number':
      return Number(a) - Number(b);

    case 'date': {
      const dateA =
        a && typeof a === 'object' && 'getTime' in a
          ? (a as Date)
          : new Date(String(a));
      const dateB =
        b && typeof b === 'object' && 'getTime' in b
          ? (b as Date)
          : new Date(String(b));
      return dateA.getTime() - dateB.getTime();
    }

    case 'boolean':
      return Number(Boolean(a)) - Number(Boolean(b));

    default:
      // String comparison (case-insensitive)
      return String(a).toLowerCase().localeCompare(String(b).toLowerCase());
  }
}

// Convert value for comparison based on data type
function convertValueForComparison(value: CellValue, dataType?: string): any {
  if (value === null || value === undefined) return value;

  switch (dataType) {
    case 'number':
      return Number(value);
    case 'date':
      return value && typeof value === 'object' && 'getTime' in value
        ? value
        : new Date(String(value));
    case 'boolean':
      return Boolean(value);
    default:
      return String(value);
  }
}

// Check if value matches filter condition
function matchesCondition(
  cellValue: CellValue,
  condition: FilterCondition,
  column: GridColumn
): boolean {
  const { operator, value, value2, values } = condition;

  // Handle empty/null checks first
  if (operator === 'isEmpty') {
    return (
      cellValue === null ||
      cellValue === undefined ||
      String(cellValue).trim() === ''
    );
  }

  if (operator === 'isNotEmpty') {
    return (
      cellValue !== null &&
      cellValue !== undefined &&
      String(cellValue).trim() !== ''
    );
  }

  // Convert values for comparison
  const convertedCellValue = convertValueForComparison(cellValue, column.type);
  const convertedFilterValue = convertValueForComparison(value, column.type);
  const convertedFilterValue2 = value2
    ? convertValueForComparison(value2, column.type)
    : undefined;

  // Handle different operators
  switch (operator) {
    case 'equals':
      return (
        compareValues(convertedCellValue, convertedFilterValue, column.type) ===
        0
      );

    case 'notEquals':
      return (
        compareValues(convertedCellValue, convertedFilterValue, column.type) !==
        0
      );

    case 'contains':
      if (typeof convertedCellValue !== 'string') return false;
      return convertedCellValue
        .toLowerCase()
        .includes(String(convertedFilterValue).toLowerCase());

    case 'notContains':
      if (typeof convertedCellValue !== 'string') return true;
      return !convertedCellValue
        .toLowerCase()
        .includes(String(convertedFilterValue).toLowerCase());

    case 'startsWith':
      if (typeof convertedCellValue !== 'string') return false;
      return convertedCellValue
        .toLowerCase()
        .startsWith(String(convertedFilterValue).toLowerCase());

    case 'endsWith':
      if (typeof convertedCellValue !== 'string') return false;
      return convertedCellValue
        .toLowerCase()
        .endsWith(String(convertedFilterValue).toLowerCase());

    case 'greaterThan':
      return (
        compareValues(convertedCellValue, convertedFilterValue, column.type) > 0
      );

    case 'greaterThanOrEqual':
      return (
        compareValues(convertedCellValue, convertedFilterValue, column.type) >=
        0
      );

    case 'lessThan':
      return (
        compareValues(convertedCellValue, convertedFilterValue, column.type) < 0
      );

    case 'lessThanOrEqual':
      return (
        compareValues(convertedCellValue, convertedFilterValue, column.type) <=
        0
      );

    case 'between': {
      if (!convertedFilterValue2) return false;
      const comp1 = compareValues(
        convertedCellValue,
        convertedFilterValue,
        column.type
      );
      const comp2 = compareValues(
        convertedCellValue,
        convertedFilterValue2,
        column.type
      );
      return comp1 >= 0 && comp2 <= 0;
    }

    case 'in':
      if (!values) return false;
      return values.some(
        val =>
          compareValues(
            convertedCellValue,
            convertValueForComparison(val, column.type),
            column.type
          ) === 0
      );

    case 'notIn':
      if (!values) return true;
      return !values.some(
        val =>
          compareValues(
            convertedCellValue,
            convertValueForComparison(val, column.type),
            column.type
          ) === 0
      );

    default:
      return false;
  }
}

// Check if row matches filter state
function rowMatchesFilter(
  row: any,
  filterState: FilterState,
  columns: GridColumn[]
): boolean {
  if (filterState.conditions.length === 0) return true;

  const results = filterState.conditions.map(condition => {
    const column = columns.find(col => col.id === condition.columnId);
    if (!column) return false;

    const cellValue = row.cells[condition.columnId]?.value;
    return matchesCondition(cellValue, condition, column);
  });

  // Apply logical operator
  return filterState.logicalOperator === 'AND'
    ? results.every(Boolean)
    : results.some(Boolean);
}

// Sort function with multi-column support
function sortData(
  data: GridData,
  sortStates: SortState[],
  columns: GridColumn[]
): GridData {
  if (sortStates.length === 0) return [...data];

  return [...data].sort((rowA, rowB) => {
    for (const sortState of sortStates) {
      const column = columns.find(col => col.id === sortState.columnId);
      if (!column) continue;

      const valueA = rowA.cells[sortState.columnId]?.value;
      const valueB = rowB.cells[sortState.columnId]?.value;

      const comparison = compareValues(valueA, valueB, column.type);

      if (comparison !== 0) {
        return sortState.direction === 'asc' ? comparison : -comparison;
      }
    }

    return 0;
  });
}

// Filter function
function filterData(
  data: GridData,
  filterState: FilterState,
  columns: GridColumn[]
): GridData {
  if (filterState.conditions.length === 0) return data;

  return data.filter(row => rowMatchesFilter(row, filterState, columns));
}

// Get filtered indices (for virtual scrolling)
function getFilteredIndices(
  data: GridData,
  filterState: FilterState,
  columns: GridColumn[]
): number[] {
  if (filterState.conditions.length === 0) {
    return data.map((_, index) => index);
  }

  const indices: number[] = [];
  data.forEach((row, index) => {
    if (rowMatchesFilter(row, filterState, columns)) {
      indices.push(index);
    }
  });

  return indices;
}

// Get visible row count
function getVisibleRowCount(
  data: GridData,
  filterState: FilterState,
  columns: GridColumn[]
): number {
  if (filterState.conditions.length === 0) return data.length;

  return getFilteredIndices(data, filterState, columns).length;
}

// Main data processor implementation
export const dataProcessor: DataProcessor = {
  sort: sortData,
  filter: filterData,
  getFilteredIndices,
  getVisibleRowCount,
};

// Utility functions for filter operators by data type
export function getAvailableOperators(dataType?: string): FilterOperator[] {
  const baseOperators: FilterOperator[] = [
    'equals',
    'notEquals',
    'isEmpty',
    'isNotEmpty',
  ];

  switch (dataType) {
    case 'text':
      return [
        ...baseOperators,
        'contains',
        'notContains',
        'startsWith',
        'endsWith',
        'in',
        'notIn',
      ];

    case 'number':
      return [
        ...baseOperators,
        'greaterThan',
        'greaterThanOrEqual',
        'lessThan',
        'lessThanOrEqual',
        'between',
        'in',
        'notIn',
      ];

    case 'date':
      return [
        ...baseOperators,
        'greaterThan',
        'greaterThanOrEqual',
        'lessThan',
        'lessThanOrEqual',
        'between',
      ];

    case 'boolean':
      return ['equals', 'notEquals'];

    default:
      return [
        ...baseOperators,
        'contains',
        'notContains',
        'startsWith',
        'endsWith',
      ];
  }
}

// Utility to get operator display names
export function getOperatorDisplayName(operator: FilterOperator): string {
  const displayNames: Record<FilterOperator, string> = {
    equals: 'Equals',
    notEquals: 'Not Equals',
    contains: 'Contains',
    notContains: 'Does Not Contain',
    startsWith: 'Starts With',
    endsWith: 'Ends With',
    greaterThan: 'Greater Than',
    greaterThanOrEqual: 'Greater Than or Equal',
    lessThan: 'Less Than',
    lessThanOrEqual: 'Less Than or Equal',
    isEmpty: 'Is Empty',
    isNotEmpty: 'Is Not Empty',
    between: 'Between',
    in: 'In',
    notIn: 'Not In',
  };

  return displayNames[operator] || operator;
}

// Utility to check if operator needs multiple values
export function operatorNeedsMultipleValues(operator: FilterOperator): boolean {
  return operator === 'between';
}

export function operatorNeedsValueList(operator: FilterOperator): boolean {
  return operator === 'in' || operator === 'notIn';
}

export function operatorNeedsNoValue(operator: FilterOperator): boolean {
  return operator === 'isEmpty' || operator === 'isNotEmpty';
}

// Performance optimization: debounced filter processing
export function createDebouncedProcessor(delay: number = 300) {
  let timeoutId: NodeJS.Timeout;

  return function debouncedProcess<T extends any[]>(
    fn: (...args: T) => any,
    ...args: T
  ): Promise<any> {
    return new Promise(resolve => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        resolve(fn(...args));
      }, delay);
    });
  };
}

// Utility to create default filter state
export function createDefaultFilterState(): FilterState {
  return {
    conditions: [],
    logicalOperator: 'AND',
  };
}

// Utility to create sort state for a column
export function createSortState(
  columnId: string,
  direction: 'asc' | 'desc',
  priority?: number
): SortState {
  const sortState: SortState = {
    columnId,
    direction,
  };

  if (priority !== undefined) {
    sortState.priority = priority;
  }

  return sortState;
}

// Utility to merge sort states (for multi-column sorting)
export function mergeSortStates(
  currentStates: SortState[],
  newState: SortState,
  multiSort: boolean
): SortState[] {
  if (!multiSort) {
    return [newState];
  }

  const existingIndex = currentStates.findIndex(
    state => state.columnId === newState.columnId
  );

  if (existingIndex >= 0) {
    // Update existing sort
    const updated = [...currentStates];
    updated[existingIndex] = newState;
    return updated;
  } else {
    // Add new sort
    return [...currentStates, { ...newState, priority: currentStates.length }];
  }
}
