// Core data types
export type CellValue = string | number | boolean | null | undefined;

export interface GridCell {
  value: CellValue;
  formula?: string;
  readonly?: boolean;
  error?: string;
  style?: CellStyle;
  validator?: (value: CellValue) => boolean | string;
}

export interface GridRow {
  id: string | number;
  cells: Record<string, GridCell>;
  height?: number;
  selected?: boolean;
  readonly?: boolean;
}

export interface GridColumn {
  id: string;
  title: string;
  width: number;
  minWidth?: number;
  maxWidth?: number;
  resizable?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  type?: 'text' | 'number' | 'boolean' | 'date' | 'custom';
  renderer?: CellRenderer;
  editor?: CellEditor;
  validator?: (value: CellValue) => boolean | string;
  readonly?: boolean;
}

export type GridData = GridRow[];

// Selection types
export interface GridSelection {
  startRow: number;
  startColumn: number;
  endRow: number;
  endColumn: number;
}

export interface GridPosition {
  row: number;
  column: number;
}

// Styling types
export interface CellStyle {
  backgroundColor?: string;
  color?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textAlign?: 'left' | 'center' | 'right';
  border?: string;
  padding?: string;
}

export interface GridTheme {
  colors: {
    background: string;
    headerBackground: string;
    borderColor: string;
    selectedBackground: string;
    selectedBorder: string;
    hoverBackground: string;
    textColor: string;
    headerTextColor: string;
  };
  spacing: {
    cellPadding: string;
    headerPadding: string;
  };
  borders: {
    cell: string;
    header: string;
    selected: string;
  };
  fonts: {
    family: string;
    size: string;
    weight: string;
  };
}

// Component types
export type CellRenderer = (props: CellRendererProps) => React.ReactNode;
export type CellEditor = (props: CellEditorProps) => React.ReactNode;

export interface CellRendererProps {
  value: CellValue;
  cell: GridCell;
  row: GridRow;
  column: GridColumn;
  rowIndex: number;
  columnIndex: number;
  isSelected: boolean;
  isEditing: boolean;
}

export interface CellEditorProps {
  value: CellValue;
  cell: GridCell;
  row: GridRow;
  column: GridColumn;
  rowIndex: number;
  columnIndex: number;
  onChange: (value: CellValue) => void;
  onCommit: () => void;
  onCancel: () => void;
}

// Event types
export interface GridEventHandlers {
  onCellClick?: (position: GridPosition, event: MouseEvent) => void;
  onCellDoubleClick?: (position: GridPosition, event: MouseEvent) => void;
  onCellChange?: (
    position: GridPosition,
    newValue: CellValue,
    oldValue: CellValue
  ) => void;
  onSelectionChange?: (selection: GridSelection | null) => void;
  onColumnResize?: (columnId: string, newWidth: number) => void;
  onRowResize?: (rowIndex: number, newHeight: number) => void;
  onSort?: (columnId: string, direction: 'asc' | 'desc' | null) => void;
  onFilter?: (columnId: string, filterValue: string) => void;
  onKeyDown?: (event: KeyboardEvent, position: GridPosition) => void;
  onCopy?: (selection: GridSelection) => void;
  onPaste?: (selection: GridSelection, success: boolean) => void;
  onCut?: (selection: GridSelection) => void;
}

// Configuration types
export interface GridConfig {
  virtualization?: {
    enabled: boolean;
    rowHeight: number;
    overscan: number;
  };
  selection?: {
    mode: 'none' | 'single' | 'multiple' | 'range';
    showBorder: boolean;
  };
  editing?: {
    enabled: boolean;
    mode: 'click' | 'doubleClick' | 'manual';
  };
  sorting?: {
    enabled: boolean;
    multiple: boolean;
  };
  filtering?: {
    enabled: boolean;
    mode: 'row' | 'header' | 'external';
  };
  resizing?: {
    columns: boolean;
    rows: boolean;
  };
  keyboard?: {
    navigation: boolean;
    editing: boolean;
  };
}

// Main Grid props
export interface GridProps {
  data: GridData;
  columns: GridColumn[];
  width?: number | string;
  height?: number | string;
  theme?: Partial<GridTheme>;
  config?: Partial<GridConfig>;
  className?: string;
  style?: React.CSSProperties;
  eventHandlers?: GridEventHandlers;
}

// Context types
export interface GridContextValue {
  data: GridData;
  filteredData: GridData;
  columns: GridColumn[];
  selection: GridSelection | null;
  editingCell: GridPosition | null;
  copiedSelection: GridSelection | null;
  currentPosition: GridPosition | null;
  sortState: SortState[];
  filterState: FilterState;
  theme: GridTheme;
  config: GridConfig;
  setData: (data: GridData) => void;
  setSelection: (selection: GridSelection | null) => void;
  setEditingCell: (position: GridPosition | null) => void;
  setCopiedSelection: (selection: GridSelection | null) => void;
  setCurrentPosition: (position: GridPosition | null) => void;
  setSortState: (sortState: SortState[]) => void;
  setFilterState: (filterState: FilterState) => void;
  addSort: (columnId: string, direction: 'asc' | 'desc') => void;
  removeSort: (columnId: string) => void;
  clearSort: () => void;
  addFilter: (condition: FilterCondition) => void;
  removeFilter: (columnId: string) => void;
  clearFilters: () => void;
  updateCell: (position: GridPosition, updates: Partial<GridCell>) => void;
  updateColumn: (columnId: string, updates: Partial<GridColumn>) => void;
  copySelection: () => Promise<any>;
  pasteToSelection: (targetSelection?: GridSelection) => Promise<boolean>;
}

// Virtualization types
export interface VirtualItem {
  index: number;
  start: number;
  end: number;
  size: number;
}

export interface VirtualRange {
  start: number;
  end: number;
  overscan: number;
}

// Formula types
export interface FormulaContext {
  getValue: (row: number, column: number) => CellValue;
  getCell: (row: number, column: number) => GridCell | undefined;
  functions: Record<string, (...args: any[]) => CellValue>;
}

// Sort and filter types
export interface SortState {
  columnId: string;
  direction: 'asc' | 'desc';
  priority?: number; // For multi-column sorting
}

export type FilterOperator =
  | 'equals'
  | 'notEquals'
  | 'contains'
  | 'notContains'
  | 'startsWith'
  | 'endsWith'
  | 'greaterThan'
  | 'greaterThanOrEqual'
  | 'lessThan'
  | 'lessThanOrEqual'
  | 'isEmpty'
  | 'isNotEmpty'
  | 'between'
  | 'in'
  | 'notIn';

export interface FilterCondition {
  columnId: string;
  operator: FilterOperator;
  value: CellValue;
  value2?: CellValue; // For 'between' operator
  values?: CellValue[]; // For 'in' and 'notIn' operators
}

export interface FilterState {
  conditions: FilterCondition[];
  logicalOperator: 'AND' | 'OR';
}

export interface FilterPreset {
  id: string;
  name: string;
  filters: FilterState;
}

// Filter component types
export interface FilterComponentProps {
  column: GridColumn;
  value?: CellValue;
  operator?: FilterOperator;
  onChange: (
    operator: FilterOperator,
    value: CellValue,
    value2?: CellValue
  ) => void;
  onClear: () => void;
  onApply: () => void;
}

export interface SortComponentProps {
  column: GridColumn;
  sortState?: SortState | undefined;
  multiSort: boolean;
  onSort: (direction: 'asc' | 'desc' | null) => void;
  onClearAll?: (() => void) | undefined;
}

// Data processing types
export interface DataProcessor {
  sort: (
    data: GridData,
    sortStates: SortState[],
    columns: GridColumn[]
  ) => GridData;
  filter: (
    data: GridData,
    filterState: FilterState,
    columns: GridColumn[]
  ) => GridData;
  getFilteredIndices: (
    data: GridData,
    filterState: FilterState,
    columns: GridColumn[]
  ) => number[];
  getVisibleRowCount: (
    data: GridData,
    filterState: FilterState,
    columns: GridColumn[]
  ) => number;
}

// Advanced filter types
export interface FilterGroup {
  id: string;
  conditions: FilterCondition[];
  logicalOperator: 'AND' | 'OR';
  groups?: FilterGroup[]; // Nested groups
}

export interface AdvancedFilterState {
  rootGroup: FilterGroup;
  presets?: FilterPreset[];
}
