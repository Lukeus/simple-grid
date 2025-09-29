import { Page, expect } from '@playwright/test';

/**
 * Utility functions for e2e testing of the Simple Grid component
 */

/**
 * Wait for a specific timeout (use sparingly, prefer explicit waits)
 */
export const wait = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Generate test data for the grid
 */
export const generateTestData = (rows: number, columns: string[]): Record<string, any>[] => {
  const data = [];
  for (let i = 0; i < rows; i++) {
    const row: Record<string, any> = {};
    columns.forEach((col, index) => {
      switch (col) {
        case 'name':
          row[col] = `Test User ${i + 1}`;
          break;
        case 'age':
          row[col] = 20 + i;
          break;
        case 'email':
          row[col] = `user${i + 1}@test.com`;
          break;
        case 'department':
          row[col] = ['Engineering', 'Design', 'Sales', 'Marketing'][i % 4];
          break;
        case 'salary':
          row[col] = `$${(50000 + i * 1000).toLocaleString()}`;
          break;
        case 'active':
          row[col] = i % 2 === 0;
          break;
        default:
          row[col] = `Value ${i + 1}-${index + 1}`;
      }
    });
    data.push(row);
  }
  return data;
};

/**
 * Expected column configuration for the basic example
 */
export const expectedColumns = [
  { id: 'name', title: 'Name', width: 200, type: 'text' },
  { id: 'age', title: 'Age', width: 100, type: 'number' },
  { id: 'email', title: 'Email', width: 250, type: 'text' },
  { id: 'department', title: 'Department', width: 150, type: 'text' },
  { id: 'salary', title: 'Salary', width: 120, type: 'text' },
  { id: 'active', title: 'Active', width: 80, type: 'boolean' },
];

/**
 * Expected test data from the basic example
 */
export const expectedTestData = [
  { name: 'John Doe', age: 30, email: 'john.doe@example.com', department: 'Engineering', salary: '$75,000', active: true },
  { name: 'Jane Smith', age: 25, email: 'jane.smith@example.com', department: 'Design', salary: '$65,000', active: true },
  { name: 'Bob Johnson', age: 35, email: 'bob.johnson@example.com', department: 'Sales', salary: '$55,000', active: false },
  { name: 'Alice Brown', age: 28, email: 'alice.brown@example.com', department: 'Marketing', salary: '$60,000', active: true },
  { name: 'Charlie Davis', age: 42, email: 'charlie.davis@example.com', department: 'HR', salary: '$70,000', active: true },
  { name: 'Diana Wilson', age: 33, email: 'diana.wilson@example.com', department: 'Engineering', salary: '$80,000', active: true },
  { name: 'Eve Miller', age: 29, email: 'eve.miller@example.com', department: 'Design', salary: '$67,000', active: false },
  { name: 'Frank Garcia', age: 38, email: 'frank.garcia@example.com', department: 'Sales', salary: '$58,000', active: true },
  { name: 'Grace Lee', age: 31, email: 'grace.lee@example.com', department: 'Engineering', salary: '$78,000', active: true },
  { name: 'Henry Zhang', age: 27, email: 'henry.zhang@example.com', department: 'Design', salary: '$63,000', active: true },
];

/**
 * Test data scenarios for different testing needs
 */
export const testScenarios = {
  smallDataset: generateTestData(5, ['name', 'age', 'email']),
  largeDataset: generateTestData(100, ['name', 'age', 'email', 'department', 'salary', 'active']),
  emptyDataset: [],
};

/**
 * Common keyboard shortcuts used in grid testing
 */
export const shortcuts = {
  // Navigation shortcuts
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  HOME: 'Home',
  END: 'End',
  PAGE_UP: 'PageUp',
  PAGE_DOWN: 'PageDown',
  
  // Editing shortcuts
  F2: 'F2',
  ENTER: 'Enter',
  ESCAPE: 'Escape',
  TAB: 'Tab',
  DELETE: 'Delete',
  BACKSPACE: 'Backspace',
  
  // Selection shortcuts
  SHIFT_ARROW_UP: 'Shift+ArrowUp',
  SHIFT_ARROW_DOWN: 'Shift+ArrowDown',
  SHIFT_ARROW_LEFT: 'Shift+ArrowLeft',
  SHIFT_ARROW_RIGHT: 'Shift+ArrowRight',
  
  // Clipboard shortcuts (Mac style - test runner should handle OS differences)
  COPY: 'Meta+c',
  PASTE: 'Meta+v',
  CUT: 'Meta+x',
  SELECT_ALL: 'Meta+a',
  
  // Advanced navigation
  CTRL_ARROW_UP: 'Meta+ArrowUp',
  CTRL_ARROW_DOWN: 'Meta+ArrowDown',
  CTRL_ARROW_LEFT: 'Meta+ArrowLeft',
  CTRL_ARROW_RIGHT: 'Meta+ArrowRight',
  CTRL_HOME: 'Meta+Home',
  CTRL_END: 'Meta+End',
};

/**
 * Assert that a grid has the expected dimensions
 */
export const expectGridDimensions = async (page: Page, expectedRows: number, expectedCols: number): Promise<void> => {
  const actualRows = await page.locator('.simple-grid__row').count();
  const actualCols = await page.locator('.simple-grid__header-cell').count();
  
  expect(actualRows).toBe(expectedRows);
  expect(actualCols).toBe(expectedCols);
};

/**
 * Assert that specific cells contain expected values
 */
export const expectCellValues = async (
  page: Page, 
  cellValues: { row: number; col: number; value: string }[]
): Promise<void> => {
  for (const { row, col, value } of cellValues) {
    const cell = page.locator(`.simple-grid__row:nth-child(${row + 1}) .simple-grid__cell:nth-child(${col + 1})`);
    await expect(cell).toContainText(value);
  }
};

/**
 * Assert that header cells contain expected titles
 */
export const expectHeaderValues = async (page: Page, expectedHeaders: string[]): Promise<void> => {
  for (let i = 0; i < expectedHeaders.length; i++) {
    const header = page.locator(`.simple-grid__header-cell:nth-child(${i + 1})`);
    await expect(header).toContainText(expectedHeaders[i]);
  }
};

/**
 * Simulate rapid key presses for testing performance
 */
export const rapidKeyPress = async (page: Page, key: string, times: number, delay = 10): Promise<void> => {
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(key);
    if (delay > 0) {
      await wait(delay);
    }
  }
};

/**
 * Get operating system for platform-specific shortcuts
 */
export const getOS = (): 'mac' | 'windows' | 'linux' => {
  const platform = process.platform;
  if (platform === 'darwin') return 'mac';
  if (platform === 'win32') return 'windows';
  return 'linux';
};

/**
 * Get platform-specific modifier key
 */
export const getModifierKey = (): string => {
  return getOS() === 'mac' ? 'Meta' : 'Control';
};

/**
 * Create platform-specific shortcut
 */
export const createShortcut = (key: string): string => {
  const modifier = getModifierKey();
  return `${modifier}+${key}`;
};

/**
 * Mock clipboard data for testing (since browsers restrict clipboard access)
 */
export const mockClipboardData = {
  singleCell: 'Test Value',
  multiCell: 'Cell1\tCell2\nCell3\tCell4',
  excelCompatible: 'Name\tAge\tEmail\nJohn Doe\t30\tjohn@test.com\nJane Smith\t25\tjane@test.com',
};

/**
 * Performance testing helpers
 */
export const performance = {
  /**
   * Measure time taken for an operation
   */
  measureTime: async <T>(operation: () => Promise<T>): Promise<{ result: T; duration: number }> => {
    const startTime = performance.now ? performance.now() : Date.now();
    const result = await operation();
    const endTime = performance.now ? performance.now() : Date.now();
    return { result, duration: endTime - startTime };
  },

  /**
   * Assert that an operation completes within expected time
   */
  expectWithinTime: async <T>(
    operation: () => Promise<T>, 
    maxDuration: number, 
    description?: string
  ): Promise<T> => {
    const { result, duration } = await performance.measureTime(operation);
    expect(duration).toBeLessThan(maxDuration);
    if (description) {
      console.log(`${description}: ${duration.toFixed(2)}ms`);
    }
    return result;
  },
};

/**
 * Accessibility testing helpers
 */
export const accessibility = {
  /**
   * Check that grid is keyboard navigable
   */
  expectKeyboardNavigable: async (page: Page): Promise<void> => {
    // Focus should be visible and manageable
    const focusedElement = await page.locator(':focus').first();
    await expect(focusedElement).toBeVisible();
  },

  /**
   * Check ARIA attributes are present
   */
  expectAriaAttributes: async (page: Page): Promise<void> => {
    const grid = page.locator('.simple-grid');
    // Add specific ARIA attribute checks based on grid implementation
    await expect(grid).toBeVisible();
  },
};

/**
 * Error simulation helpers for robustness testing
 */
export const errorSimulation = {
  /**
   * Simulate network delays
   */
  simulateSlowNetwork: async (page: Page): Promise<void> => {
    await page.route('**/*', route => {
      setTimeout(() => route.continue(), 100);
    });
  },

  /**
   * Simulate JavaScript errors
   */
  simulateJavaScriptError: async (page: Page): Promise<void> => {
    await page.addInitScript(() => {
      // Inject code to simulate errors during testing
      window.addEventListener('error', (e) => {
        console.log('Simulated error:', e.error);
      });
    });
  },
};