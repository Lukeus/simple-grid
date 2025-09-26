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
  onCellChange?: (position: GridPosition, newValue: CellValue, oldValue: CellValue) => void;
  onSelectionChange?: (selection: GridSelection | null) => void;
  onColumnResize?: (columnId: string, newWidth: number) => void;
  onRowResize?: (rowIndex: number, newHeight: number) => void;
  onSort?: (columnId: string, direction: 'asc' | 'desc' | null) => void;
  onFilter?: (columnId: string, filterValue: string) => void;
  onKeyDown?: (event: KeyboardEvent, position: GridPosition) => void;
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
  columns: GridColumn[];
  selection: GridSelection | null;
  editingCell: GridPosition | null;
  theme: GridTheme;
  config: GridConfig;
  setData: (data: GridData) => void;
  setSelection: (selection: GridSelection | null) => void;
  setEditingCell: (position: GridPosition | null) => void;
  updateCell: (position: GridPosition, updates: Partial<GridCell>) => void;
  updateColumn: (columnId: string, updates: Partial<GridColumn>) => void;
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
}

export interface FilterState {
  columnId: string;
  value: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan';
}