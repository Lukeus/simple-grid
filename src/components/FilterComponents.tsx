import React, { useState, useCallback, useEffect, useRef } from 'react';
import clsx from 'clsx';
import {
  FilterComponentProps,
  FilterOperator,
  CellValue,
  GridColumn,
} from '@/types';
import {
  getOperatorDisplayName,
  operatorNeedsMultipleValues,
  operatorNeedsNoValue,
  getAvailableOperators,
} from '@/utils/dataProcessor';

// Generic Filter Input Component
export function FilterInput({
  column,
  value = '',
  operator = 'contains',
  onChange,
  onClear,
  onApply,
}: FilterComponentProps) {
  const [localOperator, setLocalOperator] = useState<FilterOperator>(operator);
  const [localValue, setLocalValue] = useState<CellValue>(value || '');
  const [localValue2, setLocalValue2] = useState<CellValue>('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const availableOperators = getAvailableOperators(column.type);
  const needsMultipleValues = operatorNeedsMultipleValues(localOperator);
  const needsNoValue = operatorNeedsNoValue(localOperator);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleApply = useCallback(() => {
    onChange(localOperator, localValue, localValue2);
    onApply();
    setIsOpen(false);
  }, [localOperator, localValue, localValue2, onChange, onApply]);

  const handleClear = useCallback(() => {
    setLocalValue('');
    setLocalValue2('');
    setLocalOperator('contains');
    onClear();
    setIsOpen(false);
  }, [onClear]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleApply();
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    },
    [handleApply]
  );

  const renderValueInput = (
    inputValue: CellValue,
    setValue: (value: CellValue) => void,
    placeholder?: string
  ) => {
    switch (column.type) {
      case 'number':
        return (
          <input
            type="number"
            className="simple-grid__filter-input"
            value={String(inputValue || '')}
            onChange={e =>
              setValue(e.target.value ? Number(e.target.value) : '')
            }
            placeholder={placeholder}
            onKeyDown={handleKeyDown}
          />
        );

      case 'date': {
        const dateValue =
          inputValue &&
          typeof inputValue === 'object' &&
          'toISOString' in inputValue
            ? (inputValue as Date).toISOString().split('T')[0]
            : inputValue
              ? new Date(String(inputValue)).toISOString().split('T')[0]
              : '';

        return (
          <input
            type="date"
            className="simple-grid__filter-input"
            value={dateValue}
            onChange={e => setValue(e.target.value || '')}
            onKeyDown={handleKeyDown}
          />
        );
      }

      case 'boolean':
        return (
          <select
            className="simple-grid__filter-input"
            value={String(inputValue || '')}
            onChange={e => setValue(e.target.value === 'true')}
          >
            <option value="">Select...</option>
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        );

      default:
        return (
          <input
            type="text"
            className="simple-grid__filter-input"
            value={String(inputValue || '')}
            onChange={e => setValue(e.target.value)}
            placeholder={placeholder || `Filter ${column.title}...`}
            onKeyDown={handleKeyDown}
          />
        );
    }
  };

  return (
    <div className="simple-grid__filter-container" ref={dropdownRef}>
      <button
        className={clsx('simple-grid__filter-trigger', {
          'simple-grid__filter-trigger--active': localValue !== '' || isOpen,
        })}
        onClick={() => setIsOpen(!isOpen)}
        title={`Filter ${column.title}`}
      >
        🔍
      </button>

      {isOpen && (
        <div className="simple-grid__filter-dropdown">
          <div className="simple-grid__filter-header">
            <h4>Filter {column.title}</h4>
          </div>

          <div className="simple-grid__filter-content">
            <div className="simple-grid__filter-operator">
              <label>Condition:</label>
              <select
                value={localOperator}
                onChange={e =>
                  setLocalOperator(e.target.value as FilterOperator)
                }
                className="simple-grid__filter-select"
              >
                {availableOperators.map(op => (
                  <option key={op} value={op}>
                    {getOperatorDisplayName(op)}
                  </option>
                ))}
              </select>
            </div>

            {!needsNoValue && (
              <div className="simple-grid__filter-value">
                <label>Value:</label>
                {renderValueInput(localValue, setLocalValue)}
              </div>
            )}

            {needsMultipleValues && (
              <div className="simple-grid__filter-value">
                <label>To:</label>
                {renderValueInput(localValue2, setLocalValue2, 'End value')}
              </div>
            )}
          </div>

          <div className="simple-grid__filter-actions">
            <button
              className="simple-grid__filter-button simple-grid__filter-button--apply"
              onClick={handleApply}
            >
              Apply
            </button>
            <button
              className="simple-grid__filter-button simple-grid__filter-button--clear"
              onClick={handleClear}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Quick Filter Input (simplified version for header)
export function QuickFilterInput({
  column,
  value = '',
  onChange,
  onClear,
}: {
  column: GridColumn;
  value?: CellValue;
  onChange: (value: CellValue) => void;
  onClear: () => void;
}) {
  const [localValue, setLocalValue] = useState<CellValue>(value || '');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced onChange
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localValue, value, onChange]);

  const handleClear = useCallback(() => {
    setLocalValue('');
    onClear();
    inputRef.current?.focus();
  }, [onClear]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClear();
      }
    },
    [handleClear]
  );

  return (
    <div
      className={clsx('simple-grid__quick-filter', {
        'simple-grid__quick-filter--focused': isFocused,
        'simple-grid__quick-filter--has-value': localValue !== '',
      })}
    >
      <input
        ref={inputRef}
        type="text"
        className="simple-grid__quick-filter-input"
        value={String(localValue || '')}
        onChange={e => setLocalValue(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        placeholder={`Filter ${column.title}...`}
      />

      {localValue !== '' && (
        <button
          className="simple-grid__quick-filter-clear"
          onClick={handleClear}
          title="Clear filter"
        >
          ✕
        </button>
      )}
    </div>
  );
}

// Filter Badge Component (to show active filters)
export function FilterBadge({
  condition,
  column,
  onRemove,
}: {
  condition: any; // FilterCondition
  column: GridColumn;
  onRemove: () => void;
}) {
  const getDisplayValue = (value: CellValue): string => {
    if (value === null || value === undefined) return '';
    if (value && typeof value === 'object' && 'toLocaleDateString' in value) {
      return (value as Date).toLocaleDateString();
    }
    return String(value);
  };

  const displayText = operatorNeedsNoValue(condition.operator)
    ? `${column.title} ${getOperatorDisplayName(condition.operator).toLowerCase()}`
    : operatorNeedsMultipleValues(condition.operator)
      ? `${column.title} ${getOperatorDisplayName(condition.operator).toLowerCase()} ${getDisplayValue(condition.value)} and ${getDisplayValue(condition.value2)}`
      : `${column.title} ${getOperatorDisplayName(condition.operator).toLowerCase()} "${getDisplayValue(condition.value)}"`;

  return (
    <div className="simple-grid__filter-badge">
      <span className="simple-grid__filter-badge-text">{displayText}</span>
      <button
        className="simple-grid__filter-badge-remove"
        onClick={onRemove}
        title="Remove filter"
      >
        ✕
      </button>
    </div>
  );
}

// Filter Bar Component (shows all active filters)
export function FilterBar({
  filterState,
  columns,
  onRemoveFilter,
  onClearAll,
  onLogicalOperatorChange,
}: {
  filterState: any; // FilterState
  columns: GridColumn[];
  onRemoveFilter: (columnId: string) => void;
  onClearAll: () => void;
  onLogicalOperatorChange: (operator: 'AND' | 'OR') => void;
}) {
  if (filterState.conditions.length === 0) return null;

  return (
    <div className="simple-grid__filter-bar">
      <div className="simple-grid__filter-bar-content">
        <span className="simple-grid__filter-bar-label">Filters:</span>

        <div className="simple-grid__filter-badges">
          {filterState.conditions.map((condition: any, index: number) => {
            const column = columns.find(col => col.id === condition.columnId);
            if (!column) return null;

            return (
              <React.Fragment key={condition.columnId}>
                {index > 0 && (
                  <select
                    className="simple-grid__filter-logical-operator"
                    value={filterState.logicalOperator}
                    onChange={e =>
                      onLogicalOperatorChange(e.target.value as 'AND' | 'OR')
                    }
                  >
                    <option value="AND">AND</option>
                    <option value="OR">OR</option>
                  </select>
                )}

                <FilterBadge
                  condition={condition}
                  column={column}
                  onRemove={() => onRemoveFilter(condition.columnId)}
                />
              </React.Fragment>
            );
          })}
        </div>

        <button
          className="simple-grid__filter-clear-all"
          onClick={onClearAll}
          title="Clear all filters"
        >
          Clear All
        </button>
      </div>
    </div>
  );
}
