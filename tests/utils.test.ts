import { describe, it, expect } from 'vitest';

import {
  formatCellValue,
  parseColumnWidth,
  generateColumnId,
  validateCellValue,
  convertCellValue,
  getCellReference,
  parseCellReference,
  createGridData,
} from '../src/utils';

describe('formatCellValue', () => {
  it('should format text values', () => {
    expect(formatCellValue('hello', 'text')).toBe('hello');
    expect(formatCellValue(123, 'text')).toBe('123');
  });

  it('should format number values', () => {
    expect(formatCellValue(123, 'number')).toBe('123');
    expect(formatCellValue('123', 'number')).toBe('123');
  });

  it('should format boolean values', () => {
    expect(formatCellValue(true, 'boolean')).toBe('Yes');
    expect(formatCellValue(false, 'boolean')).toBe('No');
  });

  it('should handle null and undefined', () => {
    expect(formatCellValue(null)).toBe('');
    expect(formatCellValue(undefined)).toBe('');
  });
});

describe('parseColumnWidth', () => {
  it('should parse number widths', () => {
    expect(parseColumnWidth(100)).toBe(100);
    expect(parseColumnWidth(25)).toBe(50); // Minimum width
  });

  it('should parse string widths', () => {
    expect(parseColumnWidth('100')).toBe(100);
    expect(parseColumnWidth('25')).toBe(50); // Minimum width
    expect(parseColumnWidth('invalid')).toBe(100); // Default width
  });
});

describe('generateColumnId', () => {
  it('should generate clean IDs from titles', () => {
    expect(generateColumnId('Column Title', [])).toBe('column_title');
    expect(generateColumnId('First Name', [])).toBe('first_name');
  });

  it('should avoid conflicts with existing IDs', () => {
    const existing = ['column_title'];
    expect(generateColumnId('Column Title', existing)).toBe('column_title_1');
  });

  it('should handle special characters', () => {
    expect(generateColumnId('Column #1 (New)', [])).toBe('column__1__new_');
  });
});

describe('validateCellValue', () => {
  it('should validate number columns', () => {
    const column = { id: 'test', title: 'Test', width: 100, type: 'number' as const };
    
    expect(validateCellValue(123, column)).toBeNull();
    expect(validateCellValue('123', column)).toBeNull();
    expect(validateCellValue('abc', column)).toBe('Invalid number');
  });

  it('should validate boolean columns', () => {
    const column = { id: 'test', title: 'Test', width: 100, type: 'boolean' as const };
    
    expect(validateCellValue(true, column)).toBeNull();
    expect(validateCellValue('true', column)).toBeNull();
    expect(validateCellValue('yes', column)).toBeNull();
    expect(validateCellValue('maybe', column)).toBe('Invalid boolean value');
  });

  it('should use custom validators', () => {
    const column = {
      id: 'test',
      title: 'Test',
      width: 100,
      validator: (value: any) => value === 'valid' ? true : 'Custom error'
    };
    
    expect(validateCellValue('valid', column)).toBeNull();
    expect(validateCellValue('invalid', column)).toBe('Custom error');
  });
});

describe('convertCellValue', () => {
  it('should convert to numbers', () => {
    expect(convertCellValue('123', 'number')).toBe(123);
    expect(convertCellValue('abc', 'number')).toBe('abc'); // Keep original if invalid
  });

  it('should convert to booleans', () => {
    expect(convertCellValue('true', 'boolean')).toBe(true);
    expect(convertCellValue('false', 'boolean')).toBe(false);
    expect(convertCellValue('1', 'boolean')).toBe(true);
    expect(convertCellValue('0', 'boolean')).toBe(false);
  });
});

describe('getCellReference', () => {
  it('should generate Excel-style references', () => {
    expect(getCellReference(0, 0)).toBe('A1');
    expect(getCellReference(0, 25)).toBe('Z1');
    expect(getCellReference(0, 26)).toBe('AA1');
    expect(getCellReference(1, 0)).toBe('A2');
  });
});

describe('parseCellReference', () => {
  it('should parse Excel-style references', () => {
    expect(parseCellReference('A1')).toEqual({ row: 0, column: 0 });
    expect(parseCellReference('Z1')).toEqual({ row: 0, column: 25 });
    expect(parseCellReference('AA1')).toEqual({ row: 0, column: 26 });
    expect(parseCellReference('A2')).toEqual({ row: 1, column: 0 });
  });

  it('should return null for invalid references', () => {
    expect(parseCellReference('invalid')).toBeNull();
    expect(parseCellReference('123')).toBeNull();
  });
});

describe('createGridData', () => {
  it('should convert raw data to grid format', () => {
    const rawData = [
      { id: 1, name: 'John', age: 30 },
      { id: 2, name: 'Jane', age: 25 },
    ];
    
    const columns = [
      { id: 'name', title: 'Name', width: 100 },
      { id: 'age', title: 'Age', width: 80 },
    ];
    
    const gridData = createGridData(rawData, columns);
    
    expect(gridData).toHaveLength(2);
    expect(gridData[0].id).toBe(1);
    expect(gridData[0].cells.name.value).toBe('John');
    expect(gridData[0].cells.age.value).toBe(30);
  });

  it('should generate IDs when missing', () => {
    const rawData = [{ name: 'John' }];
    const columns = [{ id: 'name', title: 'Name', width: 100 }];
    
    const gridData = createGridData(rawData, columns);
    
    expect(gridData[0].id).toBe(0);
  });
});