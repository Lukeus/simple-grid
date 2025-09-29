# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

Simple Grid is an award-winning TypeScript Excel-like grid component library designed for high performance and extensive customization. It features virtual scrolling, cell editing with formulas, sorting/filtering, and React integration.

## Development Commands

### Building
- `npm run build` - Full build (TypeScript compilation + Vite bundle)
- `npm run build:types` - Generate only TypeScript declarations
- `npm run typecheck` - Type check without emitting files

### Development
- `npm run dev` - Start Vite development server
- `npm run preview` - Preview built package

### Testing
- `npm test` - Run tests with Vitest
- `npm run test:ui` - Open Vitest UI
- `npm run test:coverage` - Generate test coverage report

### Code Quality
- `npm run lint` - Run ESLint on source files
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check if code is properly formatted

### Package Management
- `npm run prepare` - Set up Husky git hooks
- `npm run prepublishOnly` - Build before publishing

## Architecture Overview

### Core Components Architecture
The grid follows a provider-based React architecture with these key layers:

1. **Grid Component** (`src/components/Grid.tsx`) - Main entry point that orchestrates all sub-components
2. **GridProvider** (`src/components/GridProvider.tsx`) - Context provider managing global state via useReducer
3. **Sub-components** - GridHeader, GridBody, GridSelection handle specific rendering concerns
4. **Hooks Layer** - Custom hooks for virtualization, selection, keyboard navigation, and resizing

### State Management Pattern
- Central state managed via React Context + useReducer pattern
- State includes: data, selection, editingCell, theme, and config
- Actions: SET_DATA, SET_SELECTION, SET_EDITING_CELL, UPDATE_CELL, UPDATE_COLUMN
- Deep merging of default configurations with user overrides

### Data Flow Architecture
```
Raw Data → createGridData() → GridData (standardized format)
GridData → GridProvider (central state) → Sub-components → Rendered Grid
```

### Key Data Structures
- **GridData**: Array of GridRow objects with cells keyed by column ID
- **GridColumn**: Column definitions with type, validation, and rendering configuration
- **GridCell**: Individual cell with value, formula, styling, and validation state

### Virtual Scrolling Implementation
- `useGridVirtualization` hook calculates visible items based on scroll position
- Only renders visible rows + overscan buffer for performance
- Dynamic row height support with configurable defaults

### Path Aliases
TypeScript path mapping configured for:
- `@/*` → `src/*`
- `@/components/*` → `src/components/*`
- `@/types/*` → `src/types/*`
- `@/utils/*` → `src/utils/*`
- `@/hooks/*` → `src/hooks/*`

## Key Development Patterns

### Component Composition
- Main Grid component orchestrates sub-components through provider pattern
- Each sub-component focuses on single responsibility (header, body, selection)
- Event handlers passed down through props, state managed centrally

### Hook-Based Logic Separation
- Complex logic extracted into custom hooks for reusability and testing
- Each hook manages specific concern: virtualization, selection, keyboard, resizing
- Hooks return both state and handlers for clean component integration

### Type-First Development
- Comprehensive TypeScript types in `src/types/index.ts`
- All interfaces exported for external consumption
- Generic types like `CellValue`, `CellRenderer`, `CellEditor` for extensibility

### Theme and Configuration System
- Deep merge pattern for combining user config with defaults
- Partial type support allows selective overrides
- CSS custom properties generated from theme object

### Validation Architecture
- Multi-layer validation: column-level validators + type-based validation
- Error state stored per cell, displayable in UI
- Custom validator functions take precedence over built-in type validation

## Testing Strategy

- Vitest configuration with jsdom environment for React testing
- Setup file at `tests/setup.ts`
- Coverage reporting with v8 provider
- Path aliases mirrored from main TypeScript config

## Build Configuration

### Vite Library Build
- Entry point: `src/index.ts`
- Output formats: ES modules and UMD
- External dependencies: React, React-DOM
- Source maps enabled for debugging
- TypeScript declarations generated via vite-plugin-dts

### SCSS Processing
- SCSS variables imported globally from `src/styles/variables.scss`
- Component styles follow BEM-like naming convention: `simple-grid__component`

## Performance Considerations

- Virtual scrolling enabled by default for datasets > 100 rows
- Event handler debouncing/throttling in utility functions
- Memoization patterns in provider for expensive computations
- Minimal DOM updates through React's reconciliation + virtual scrolling

## Package Distribution

- Main: `dist/index.js` (CommonJS)
- Module: `dist/index.esm.js` (ES modules)
- Types: `dist/index.d.ts`
- Peer dependencies: React 16.8+ for hooks support
- Node.js 16+ minimum version requirement