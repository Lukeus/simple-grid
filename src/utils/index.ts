import { CellValue, GridColumn, GridData, GridCell } from '@/types';

/**
 * Creates grid data from raw data array
 */
export function createGridData(
  rawData: Record<string, any>[],
  columns: GridColumn[]
): GridData {
  return rawData.map((item, index) => {
    const cells: Record<string, GridCell> = {};

    columns.forEach(column => {
      const value = item[column.id];
      cells[column.id] = {
        value: value ?? null,
        readonly: column.readonly || false,
      };
    });

    return {
      id: item.id ?? index,
      cells,
    };
  });
}

/**
 * Formats cell value for display
 */
export function formatCellValue(
  value: CellValue,
  columnType: GridColumn['type'] = 'text'
): string {
  if (value === null || value === undefined) {
    return '';
  }

  switch (columnType) {
    case 'number':
      return typeof value === 'number' ? value.toString() : String(value);
    case 'boolean':
      return value ? 'Yes' : 'No';
    case 'date':
      if (value && typeof value === 'object' && 'toLocaleDateString' in value) {
        return (value as Date).toLocaleDateString();
      }
      return String(value);
    default:
      return String(value);
  }
}

/**
 * Parses column width from various formats
 */
export function parseColumnWidth(width: number | string): number {
  if (typeof width === 'number') {
    return Math.max(width, 50); // Minimum width
  }

  const parsed = parseInt(width, 10);
  return isNaN(parsed) ? 100 : Math.max(parsed, 50);
}

/**
 * Generates a unique column ID
 */
export function generateColumnId(title: string, existingIds: string[]): string {
  const baseId = title.toLowerCase().replace(/[^a-z0-9]/g, '_');
  let id = baseId;
  let counter = 1;

  while (existingIds.includes(id)) {
    id = `${baseId}_${counter}`;
    counter++;
  }

  return id;
}

/**
 * Validates cell value against column type and validator
 */
export function validateCellValue(
  value: CellValue,
  column: GridColumn
): string | null {
  // Custom validator takes precedence
  if (column.validator) {
    const result = column.validator(value);
    return typeof result === 'string' ? result : null;
  }

  // Type validation
  if (value === null || value === undefined || value === '') {
    return null; // Allow empty values
  }

  switch (column.type) {
    case 'number':
      if (typeof value !== 'number' && isNaN(Number(value))) {
        return 'Invalid number';
      }
      break;
    case 'boolean':
      if (
        typeof value !== 'boolean' &&
        !['true', 'false', '1', '0', 'yes', 'no'].includes(
          String(value).toLowerCase()
        )
      ) {
        return 'Invalid boolean value';
      }
      break;
    case 'date':
      if (
        !(value && typeof value === 'object' && 'getTime' in value) &&
        isNaN(Date.parse(String(value)))
      ) {
        return 'Invalid date';
      }
      break;
  }

  return null;
}

/**
 * Converts cell value to appropriate type
 */
export function convertCellValue(
  value: CellValue,
  columnType: GridColumn['type'] = 'text'
): CellValue {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  switch (columnType) {
    case 'number': {
      const num = Number(value);
      return isNaN(num) ? value : num;
    }
    case 'boolean': {
      if (typeof value === 'boolean') return value;
      const str = String(value).toLowerCase();
      return ['true', '1', 'yes'].includes(str);
    }
    case 'date': {
      if (value && typeof value === 'object' && 'getTime' in value)
        return value;
      const date = new Date(String(value));
      return isNaN(date.getTime()) ? value : String(date.toLocaleDateString());
    }
    default:
      return String(value);
  }
}

/**
 * Gets the display position of a column
 */
export function getColumnPosition(
  columnId: string,
  columns: GridColumn[]
): number {
  return columns.findIndex(col => col.id === columnId);
}

/**
 * Gets the display position of a row
 */
export function getRowPosition(rowId: string | number, data: GridData): number {
  return data.findIndex(row => row.id === rowId);
}

/**
 * Clamps a number between min and max values
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Debounces a function call
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * Throttles a function call
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
}

/**
 * Deep merges two objects
 */
export function deepMerge<T>(target: T, source: Partial<T>): T {
  const result = { ...target };

  Object.keys(source).forEach(key => {
    const sourceValue = source[key as keyof T];
    const targetValue = result[key as keyof T];

    if (
      sourceValue &&
      typeof sourceValue === 'object' &&
      targetValue &&
      typeof targetValue === 'object' &&
      !Array.isArray(sourceValue) &&
      !Array.isArray(targetValue)
    ) {
      result[key as keyof T] = deepMerge(targetValue, sourceValue as any);
    } else if (sourceValue !== undefined) {
      (result as any)[key] = sourceValue;
    }
  });

  return result;
}

/**
 * Creates a range of numbers
 */
export function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

/**
 * Checks if a value is empty
 */
export function isEmpty(value: CellValue): boolean {
  return value === null || value === undefined || value === '';
}

/**
 * Gets cell reference in Excel format (A1, B2, etc.)
 */
export function getCellReference(row: number, column: number): string {
  let columnName = '';
  let columnIndex = column;

  while (columnIndex >= 0) {
    columnName = String.fromCharCode(65 + (columnIndex % 26)) + columnName;
    columnIndex = Math.floor(columnIndex / 26) - 1;
  }

  return `${columnName}${row + 1}`;
}

/**
 * Parses Excel-style cell reference to row/column indices
 */
export function parseCellReference(
  reference: string
): { row: number; column: number } | null {
  const match = reference.match(/^([A-Z]+)(\d+)$/);
  if (!match) return null;

  const [, columnName, rowString] = match;

  let column = 0;
  for (let i = 0; i < columnName.length; i++) {
    column = column * 26 + (columnName.charCodeAt(i) - 64);
  }
  column -= 1;

  const row = parseInt(rowString, 10) - 1;

  return { row, column };
}

// Re-export clipboard utilities
export * from './clipboard';

// Re-export data processing utilities
export * from './dataProcessor';

// Re-export data generation utilities
export * from './dataGenerator';
