# Simple Grid API Documentation

## Overview

Simple Grid is an award-winning TypeScript Excel-like grid component designed for high performance and ease of use. It provides a comprehensive set of features including virtual scrolling, cell editing, sorting, filtering, and extensive customization options.

## Installation

```bash
npm install simple-grid
# or
yarn add simple-grid
# or
pnpm add simple-grid
```

## Basic Usage

```tsx
import React from 'react';
import { Grid, GridColumn, GridData } from 'simple-grid';

const MyComponent = () => {
  const columns: GridColumn[] = [
    { id: 'name', title: 'Name', width: 150, type: 'text' },
    { id: 'age', title: 'Age', width: 80, type: 'number' },
    { id: 'email', title: 'Email', width: 200, type: 'text' },
  ];

  const data = [
    { name: 'John Doe', age: 30, email: 'john@example.com' },
    { name: 'Jane Smith', age: 25, email: 'jane@example.com' },
  ];

  return (
    <Grid 
      data={data}
      columns={columns}
      height={400}
      width="100%"
    />
  );
};
```

## Components

### Grid

The main grid component that renders the data table.

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `data` | `GridData \| Record<string, any>[]` | ✅ | - | The data to display in the grid |
| `columns` | `GridColumn[]` | ✅ | - | Column definitions |
| `width` | `number \| string` | ❌ | `'100%'` | Grid width |
| `height` | `number \| string` | ❌ | `400` | Grid height |
| `theme` | `Partial<GridTheme>` | ❌ | - | Custom theme overrides |
| `config` | `Partial<GridConfig>` | ❌ | - | Configuration options |
| `className` | `string` | ❌ | - | Additional CSS class name |
| `style` | `React.CSSProperties` | ❌ | - | Inline styles |
| `eventHandlers` | `GridEventHandlers` | ❌ | - | Event handlers |

### GridProvider

Context provider for grid state management. Automatically used by the Grid component.

#### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `children` | `React.ReactNode` | ✅ | Child components |
| `initialData` | `GridData` | ✅ | Initial grid data |
| `columns` | `GridColumn[]` | ✅ | Column definitions |
| `theme` | `Partial<GridTheme>` | ❌ | Theme customization |
| `config` | `Partial<GridConfig>` | ❌ | Configuration options |

## Types

### GridColumn

Defines the structure and behavior of a grid column.

```tsx
interface GridColumn {
  id: string;                    // Unique column identifier
  title: string;                 // Column header text
  width: number;                 // Column width in pixels
  minWidth?: number;             // Minimum column width
  maxWidth?: number;             // Maximum column width
  resizable?: boolean;           // Whether column can be resized
  sortable?: boolean;            // Whether column can be sorted
  filterable?: boolean;          // Whether column can be filtered
  type?: 'text' | 'number' | 'boolean' | 'date' | 'custom';
  renderer?: CellRenderer;       // Custom cell renderer
  editor?: CellEditor;           // Custom cell editor
  validator?: (value: CellValue) => boolean | string;
  readonly?: boolean;            // Whether column is read-only
}
```

### GridData

The data structure for grid rows.

```tsx
type GridData = GridRow[];

interface GridRow {
  id: string | number;           // Unique row identifier
  cells: Record<string, GridCell>; // Cell data keyed by column ID
  height?: number;               // Custom row height
  selected?: boolean;            // Whether row is selected
  readonly?: boolean;            // Whether row is read-only
}
```

### GridCell

Individual cell data structure.

```tsx
interface GridCell {
  value: CellValue;              // Cell value
  formula?: string;              // Excel-like formula
  readonly?: boolean;            // Whether cell is read-only
  error?: string;                // Validation error message
  style?: CellStyle;             // Custom cell styling
  validator?: (value: CellValue) => boolean | string;
}
```

### GridConfig

Configuration options for grid behavior.

```tsx
interface GridConfig {
  virtualization?: {
    enabled: boolean;            // Enable virtual scrolling
    rowHeight: number;           // Default row height
    overscan: number;            // Number of rows to render outside viewport
  };
  selection?: {
    mode: 'none' | 'single' | 'multiple' | 'range';
    showBorder: boolean;         // Show selection border
  };
  editing?: {
    enabled: boolean;            // Enable cell editing
    mode: 'click' | 'doubleClick' | 'manual';
  };
  sorting?: {
    enabled: boolean;            // Enable column sorting
    multiple: boolean;           // Allow multiple column sorting
  };
  filtering?: {
    enabled: boolean;            // Enable filtering
    mode: 'row' | 'header' | 'external';
  };
  resizing?: {
    columns: boolean;            // Enable column resizing
    rows: boolean;               // Enable row resizing
  };
  keyboard?: {
    navigation: boolean;         // Enable keyboard navigation
    editing: boolean;            // Enable keyboard editing
  };
}
```

### GridTheme

Theme customization options.

```tsx
interface GridTheme {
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
```

### Event Handlers

```tsx
interface GridEventHandlers {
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
```

## Hooks

### useGrid

Hook to access grid context within a grid component.

```tsx
const gridContext = useGrid();
```

### useGridVirtualization

Hook for managing virtual scrolling.

```tsx
const {
  virtualItems,
  virtualRange,
  scrollTop,
  totalHeight,
  handleScroll
} = useGridVirtualization(totalRows, rowHeight, containerHeight, overscan);
```

### useGridSelection

Hook for managing grid selection.

```tsx
const {
  selection,
  isSelecting,
  startSelection,
  updateSelection,
  endSelection,
  clearSelection,
  isPositionSelected
} = useGridSelection(totalRows, totalColumns, selectionMode);
```

### useGridKeyboard

Hook for keyboard navigation.

```tsx
const { handleKeyDown } = useGridKeyboard(
  data,
  columns,
  currentPosition,
  onPositionChange,
  onStartEdit
);
```

### useGridResize

Hook for column resizing functionality.

```tsx
const {
  isResizing,
  resizingColumn,
  startResize
} = useGridResize();
```

## Utility Functions

### createGridData

Converts raw data array to grid format.

```tsx
const gridData = createGridData(rawData, columns);
```

### formatCellValue

Formats cell values for display.

```tsx
const formatted = formatCellValue(value, columnType);
```

### parseColumnWidth

Parses column width from various formats.

```tsx
const width = parseColumnWidth('100px'); // Returns 100
```

### generateColumnId

Generates unique column IDs.

```tsx
const id = generateColumnId('Column Title', existingIds);
```

### validateCellValue

Validates cell values against column constraints.

```tsx
const error = validateCellValue(value, column); // Returns null or error string
```

### getCellReference

Gets Excel-style cell reference.

```tsx
const ref = getCellReference(0, 0); // Returns 'A1'
```

### parseCellReference

Parses Excel-style cell reference.

```tsx
const position = parseCellReference('A1'); // Returns { row: 0, column: 0 }
```

## Themes

The grid comes with several built-in themes:

### Default Theme

Clean, modern appearance with GitHub-inspired colors.

### Dark Theme

```tsx
<Grid 
  data={data}
  columns={columns}
  className="simple-grid--theme-dark"
/>
```

### Minimal Theme

```tsx
<Grid 
  data={data}
  columns={columns}
  className="simple-grid--theme-minimal"
/>
```

### Compact Theme

```tsx
<Grid 
  data={data}
  columns={columns}
  className="simple-grid--theme-compact"
/>
```

### Excel Theme

```tsx
<Grid 
  data={data}
  columns={columns}
  className="simple-grid--theme-excel"
/>
```

## Examples

### Basic Data Grid

```tsx
import { Grid } from 'simple-grid';

const BasicExample = () => {
  const columns = [
    { id: 'name', title: 'Name', width: 150 },
    { id: 'email', title: 'Email', width: 200 },
  ];

  const data = [
    { name: 'John', email: 'john@example.com' },
    { name: 'Jane', email: 'jane@example.com' },
  ];

  return <Grid data={data} columns={columns} />;
};
```

### Editable Grid with Events

```tsx
const EditableExample = () => {
  const [data, setData] = useState(initialData);

  const handleCellChange = (position, newValue, oldValue) => {
    // Update data state
    const newData = [...data];
    const columnId = columns[position.column].id;
    newData[position.row][columnId] = newValue;
    setData(newData);
  };

  return (
    <Grid 
      data={data}
      columns={columns}
      config={{
        editing: { enabled: true, mode: 'doubleClick' }
      }}
      eventHandlers={{
        onCellChange: handleCellChange
      }}
    />
  );
};
```

### Custom Themed Grid

```tsx
const CustomThemedExample = () => {
  const customTheme = {
    colors: {
      background: '#ffffff',
      headerBackground: '#f0f0f0',
      selectedBackground: '#e3f2fd',
      selectedBorder: '#1976d2',
    }
  };

  return (
    <Grid 
      data={data}
      columns={columns}
      theme={customTheme}
    />
  );
};
```

## Performance Considerations

- **Virtual Scrolling**: Enabled by default for datasets with more than 100 rows
- **Cell Rendering**: Only visible cells are rendered and updated
- **Memory Management**: Efficient data structures minimize memory usage
- **Event Handling**: Debounced and throttled where appropriate

## Browser Support

- Chrome 70+
- Firefox 70+
- Safari 12+
- Edge 79+

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines on contributing to Simple Grid.

## License

MIT License. See [LICENSE](../LICENSE) for more information.