# E2E Testing with Playwright

This directory contains end-to-end tests for the Simple Grid component using Playwright.

## Overview

The e2e tests validate the complete functionality of the grid component in real browser environments, covering:

- **Basic Grid Functionality**: Loading, display, structure, and data rendering
- **Cell Selection**: Single and multi-cell selection with mouse and keyboard
- **Navigation**: Arrow keys, Home/End, Page Up/Down, Excel-like navigation patterns
- **Editing**: Cell editing with various input methods and keyboard shortcuts
- **Clipboard Operations**: Copy, cut, paste operations with Excel compatibility
- **Performance**: Response time validation for various operations
- **Accessibility**: Keyboard navigation and screen reader compatibility
- **Cross-browser Support**: Testing across Chrome, Firefox, and Safari

## Test Structure

```
tests/e2e/
├── utils/
│   ├── grid-page.ts      # Page Object Model for grid interactions
│   └── test-helpers.ts   # Utility functions and test data
├── grid-basics.spec.ts   # Basic grid functionality tests
├── grid-advanced.spec.ts # Advanced features and edge cases
└── README.md            # This file
```

## Page Object Model

The `GridPage` class in `utils/grid-page.ts` provides a high-level API for interacting with the grid:

```typescript
const gridPage = new GridPage(page);

// Navigate to the test page
await gridPage.goto();

// Basic interactions
await gridPage.clickCell(row, col);
await gridPage.getCellText(row, col);
await gridPage.expectCellToBeSelected(row, col);

// Advanced interactions
await gridPage.selectCellRange(startRow, startCol, endRow, endCol);
await gridPage.copySelection();
await gridPage.pasteToSelection();
```

## Running Tests

### Basic Commands

```bash
# Run all e2e tests
npm run test:e2e

# Run tests with UI mode (interactive)
npm run test:e2e:ui

# Run tests in headed mode (visible browser)
npm run test:e2e:headed

# Debug specific test
npm run test:e2e:debug

# Show test report
npm run test:e2e:report
```

### Advanced Options

```bash
# Run specific test file
npx playwright test grid-basics.spec.ts

# Run tests in specific browser
npx playwright test --project=chromium

# Run with verbose output
npx playwright test --reporter=list

# Update snapshots
npx playwright test --update-snapshots
```

## Test Categories

### 1. Basic Functionality (`grid-basics.spec.ts`)

- **Grid Structure**: Validates proper loading and display
- **Data Display**: Ensures correct data rendering in cells
- **Mouse Interactions**: Click selection and navigation
- **Keyboard Navigation**: Arrow keys, Home/End, Page Up/Down
- **Performance**: Basic response time validation
- **Responsiveness**: Grid behavior across different viewport sizes

### 2. Advanced Features (`grid-advanced.spec.ts`)

- **Cell Editing**: F2, Enter, direct typing, Tab navigation
- **Multi-Selection**: Shift+Click, drag selection, Shift+Arrow keys
- **Clipboard Operations**: Copy (Ctrl+C), Paste (Ctrl+V), Cut (Ctrl+X)
- **Excel-like Navigation**: Ctrl+Arrow for boundary jumping
- **Error Handling**: Graceful handling of invalid operations
- **Accessibility**: Screen reader support, focus management
- **Cross-browser Compatibility**: Platform-specific behavior

## Key Features Tested

### Navigation Patterns
- **Arrow Keys**: Standard cell-by-cell navigation
- **Ctrl+Arrow**: Jump to data boundaries (Excel-like)
- **Home/End**: Row start/end navigation
- **Ctrl+Home/End**: Grid start/end navigation
- **Page Up/Down**: Multi-row jumping

### Selection Modes
- **Single Cell**: Click selection
- **Range Selection**: Drag or Shift+Click
- **Extended Selection**: Shift+Arrow keys
- **Select All**: Ctrl+A

### Clipboard Integration
- **Copy**: Preserve cell data and formatting
- **Cut**: Remove and store cell data
- **Paste**: Insert data with type validation
- **Excel Compatibility**: TSV format support

### Performance Benchmarks
- **Navigation**: < 100ms per operation
- **Selection**: < 200ms for large ranges
- **Clipboard**: < 500ms for copy/paste operations
- **Editing**: < 300ms for edit start/finish

## Test Data

The tests use predefined datasets located in `test-helpers.ts`:

```typescript
// Sample data matching the basic example
expectedTestData: Array<{
  name: string;
  age: number;
  email: string;
  department: string;
  salary: string;
  active: boolean;
}>

// Generated test data for various scenarios
testScenarios: {
  smallDataset: 5 rows
  largeDataset: 100 rows
  emptyDataset: 0 rows
}
```

## Browser Support

Tests run on multiple browsers to ensure compatibility:

- **Chromium**: Primary test target
- **Firefox**: Cross-engine validation  
- **WebKit**: Safari compatibility

## CI/CD Integration

Tests are automatically run in GitHub Actions:

- **Pull Requests**: Full test suite on all browsers
- **Main Branch**: Full suite + artifact upload
- **Nightly**: Extended test suite with performance monitoring

## Test Reports

Playwright generates comprehensive reports:

- **HTML Report**: Visual test results with screenshots/videos
- **JSON Report**: Machine-readable results for CI/CD
- **Screenshots**: Captured on test failures
- **Videos**: Recorded for debugging failing tests
- **Traces**: Detailed execution traces for debugging

## Debugging Tests

### Visual Debugging
```bash
# Open test in UI mode for step-by-step execution
npm run test:e2e:ui

# Run with headed browser to watch test execution  
npm run test:e2e:headed
```

### Debug Mode
```bash
# Pause test execution for manual debugging
npm run test:e2e:debug
```

### Screenshots and Videos
Failed tests automatically capture:
- Screenshots at failure point
- Full video recording of test execution
- DOM state and console logs

## Contributing

When adding new tests:

1. **Use the Page Object Model**: Extend `GridPage` for new interactions
2. **Follow Test Structure**: Group related tests in describe blocks
3. **Add Performance Checks**: Use `performance.expectWithinTime()` for timing-critical operations
4. **Handle Cross-browser Differences**: Use platform-specific helpers when needed
5. **Include Error Cases**: Test both success and failure scenarios
6. **Document New Features**: Update this README for new test capabilities

## Test Environment

- **Node.js**: >= 18.0.0
- **Playwright**: Latest version with browser auto-download
- **TypeScript**: Strict mode enabled
- **Test Runner**: Playwright Test with parallel execution
- **Reporting**: HTML, JSON, and GitHub Actions integration

## Known Limitations

The current tests are designed for the demo implementation and may need adjustment when testing a full grid implementation:

1. **Mock Functionality**: Some features in the demo are mocked (editing, clipboard)
2. **Limited Data**: Tests use small, static datasets
3. **Browser Limitations**: Clipboard operations have security restrictions in some browsers
4. **Performance**: Benchmarks are based on demo performance, not production grid

These tests provide a solid foundation for validating a complete grid implementation.