# Simple Grid

An award-winning TypeScript Excel-like grid component with advanced features.

## Features

🚀 **Performance**
- Virtual scrolling for handling large datasets
- Optimized rendering with minimal DOM updates
- Smooth scrolling and interaction

📊 **Excel-like Features**
- Cell editing with various input types
- Formula support with cell references
- Sorting and filtering capabilities
- Resizable columns and rows
- Keyboard navigation (arrow keys, Tab, Enter)

🎨 **Customization**
- Theming support
- Custom cell renderers
- Flexible styling options
- Responsive design

🔧 **Developer Experience**
- Full TypeScript support
- React integration (optional)
- Comprehensive API
- Extensive documentation

## Installation

```bash
npm install simple-grid
# or
yarn add simple-grid
# or
pnpm add simple-grid
```

## Quick Start

```typescript
import { Grid, GridColumn, GridData } from 'simple-grid';

const columns: GridColumn[] = [
  { id: 'name', title: 'Name', width: 150 },
  { id: 'age', title: 'Age', width: 80 },
  { id: 'email', title: 'Email', width: 200 },
];

const data: GridData = [
  { name: 'John Doe', age: 30, email: 'john@example.com' },
  { name: 'Jane Smith', age: 25, email: 'jane@example.com' },
];

const MyComponent = () => {
  return (
    <Grid 
      columns={columns}
      data={data}
      height={400}
      width={800}
    />
  );
};
```

## Documentation

For detailed documentation, examples, and API reference, visit our [documentation site](./docs).

## Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

## License

MIT License. See [LICENSE](./LICENSE) for more information.