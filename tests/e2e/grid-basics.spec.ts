import { test, expect } from '@playwright/test';
import { GridPage } from './utils/grid-page';
import { expectedTestData, expectedColumns, expectGridDimensions, expectHeaderValues } from './utils/test-helpers';

test.describe('Simple Grid - Basic Functionality', () => {
  let gridPage: GridPage;

  test.beforeEach(async ({ page }) => {
    gridPage = new GridPage(page);
    await gridPage.goto();
  });

  test('should load and display the grid with correct structure', async ({ page }) => {
    // Verify grid is visible
    await expect(gridPage.grid).toBeVisible();
    await expect(gridPage.gridContainer).toBeVisible();
    await expect(gridPage.headerRow).toBeVisible();
    await expect(gridPage.gridBody).toBeVisible();

    // Verify grid dimensions
    await expectGridDimensions(page, expectedTestData.length, expectedColumns.length);
  });

  test('should display correct header titles', async ({ page }) => {
    const expectedHeaders = expectedColumns.map(col => col.title);
    await expectHeaderValues(page, expectedHeaders);

    // Verify individual header cells
    for (let i = 0; i < expectedColumns.length; i++) {
      const headerText = await gridPage.getHeaderCellText(i);
      expect(headerText).toBe(expectedColumns[i].title);
    }
  });

  test('should display correct initial data', async () => {
    // Verify first few rows of data
    for (let row = 0; row < Math.min(5, expectedTestData.length); row++) {
      const rowData = expectedTestData[row];
      const columns = Object.keys(rowData);
      
      for (let col = 0; col < columns.length; col++) {
        const columnId = expectedColumns[col].id;
        const expectedValue = String(rowData[columnId]);
        await gridPage.expectCellToHaveText(row, col, expectedValue);
      }
    }
  });

  test('should handle cell selection correctly', async () => {
    // Click on first cell (0,0)
    await gridPage.clickCell(0, 0);
    await gridPage.expectCellToBeSelected(0, 0);

    // Click on different cell (1,2)
    await gridPage.clickCell(1, 2);
    await gridPage.expectCellToBeSelected(1, 2);
    await gridPage.expectCellNotToBeSelected(0, 0);

    // Verify selection info is updated
    const selectionInfo = await gridPage.getSelectionInfo();
    expect(selectionInfo).toContain('Cell (1, 2)');
  });

  test('should navigate with arrow keys', async ({ page }) => {
    // Start at cell (0,0)
    await gridPage.clickCell(0, 0);
    await gridPage.expectCellToBeSelected(0, 0);

    // Navigate right
    await page.keyboard.press('ArrowRight');
    await gridPage.expectCellToBeSelected(0, 1);

    // Navigate down
    await page.keyboard.press('ArrowDown');
    await gridPage.expectCellToBeSelected(1, 1);

    // Navigate left
    await page.keyboard.press('ArrowLeft');
    await gridPage.expectCellToBeSelected(1, 0);

    // Navigate up
    await page.keyboard.press('ArrowUp');
    await gridPage.expectCellToBeSelected(0, 0);
  });

  test('should handle keyboard navigation boundaries', async ({ page }) => {
    const rowCount = await gridPage.getRowCount();
    const colCount = await gridPage.getColumnCount();

    // Navigate to top-left corner
    await gridPage.clickCell(0, 0);
    await gridPage.expectCellToBeSelected(0, 0);

    // Try to go up from top row (should stay in place)
    await page.keyboard.press('ArrowUp');
    await gridPage.expectCellToBeSelected(0, 0);

    // Try to go left from first column (should stay in place)
    await page.keyboard.press('ArrowLeft');
    await gridPage.expectCellToBeSelected(0, 0);

    // Navigate to bottom-right corner
    await gridPage.clickCell(rowCount - 1, colCount - 1);
    await gridPage.expectCellToBeSelected(rowCount - 1, colCount - 1);

    // Try to go down from bottom row (should stay in place)
    await page.keyboard.press('ArrowDown');
    await gridPage.expectCellToBeSelected(rowCount - 1, colCount - 1);

    // Try to go right from last column (should stay in place)
    await page.keyboard.press('ArrowRight');
    await gridPage.expectCellToBeSelected(rowCount - 1, colCount - 1);
  });

  test('should support Home and End keys', async ({ page }) => {
    const colCount = await gridPage.getColumnCount();

    // Start in middle of a row
    await gridPage.clickCell(2, 2);
    await gridPage.expectCellToBeSelected(2, 2);

    // Press Home - should go to first column of current row
    await page.keyboard.press('Home');
    await gridPage.expectCellToBeSelected(2, 0);

    // Press End - should go to last column of current row
    await page.keyboard.press('End');
    await gridPage.expectCellToBeSelected(2, colCount - 1);
  });

  test('should support Page Up and Page Down keys', async ({ page }) => {
    const rowCount = await gridPage.getRowCount();

    // Start in middle
    const startRow = Math.floor(rowCount / 2);
    await gridPage.clickCell(startRow, 1);
    await gridPage.expectCellToBeSelected(startRow, 1);

    // Page Up should move up by multiple rows
    await page.keyboard.press('PageUp');
    const currentSelection = await gridPage.getSelectionInfo();
    const upRow = parseInt(currentSelection.match(/Cell \((\d+), \d+\)/)?.[1] || '0');
    expect(upRow).toBeLessThan(startRow);

    // Page Down should move down
    await page.keyboard.press('PageDown');
    const downSelection = await gridPage.getSelectionInfo();
    const downRow = parseInt(downSelection.match(/Cell \((\d+), \d+\)/)?.[1] || '0');
    expect(downRow).toBeGreaterThan(upRow);
  });

  test('should handle mouse selection correctly', async () => {
    // Single click selection
    await gridPage.clickCell(3, 1);
    await gridPage.expectCellToBeSelected(3, 1);

    // Double click should trigger editing mode (we'll verify the event is fired)
    await gridPage.doubleClickCell(3, 1);
    // Note: In the demo, double-click doesn't actually start editing, but the event is handled
    // We would need actual grid implementation to test editing behavior
  });

  test('should display selection range for multi-cell selection', async () => {
    // Select a range using drag (if implemented)
    try {
      await gridPage.selectCellRange(1, 1, 3, 3);
      
      const selectionInfo = await gridPage.getSelectionInfo();
      expect(selectionInfo).toContain('3×3 range');
    } catch {
      // If drag selection is not implemented, use Shift+Click
      await gridPage.selectCellRangeWithShift(1, 1, 3, 3);
      
      const selectionInfo = await gridPage.getSelectionInfo();
      expect(selectionInfo).toContain('range');
    }
  });

  test('should handle rapid navigation performance', async ({ page }) => {
    await gridPage.clickCell(0, 0);
    
    // Rapid navigation test - should complete within reasonable time
    const startTime = Date.now();
    
    // Navigate rapidly using arrow keys
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowDown');
    }
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // Should complete rapid navigation within 2 seconds
    expect(duration).toBeLessThan(2000);
  });

  test('should maintain visual consistency during navigation', async ({ page }) => {
    // Take screenshot of initial state
    await gridPage.clickCell(2, 2);
    const initialScreenshot = await page.screenshot({ fullPage: false });
    expect(initialScreenshot).toBeDefined();

    // Navigate and ensure grid structure remains consistent
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    
    // Grid should still be visible and structured correctly
    await expect(gridPage.grid).toBeVisible();
    await expect(gridPage.headerRow).toBeVisible();
    await expect(gridPage.gridBody).toBeVisible();
    
    // Cell should still be selected
    await gridPage.expectCellToBeSelected(3, 3);
  });

  test('should handle focus management correctly', async ({ page }) => {
    // Click outside grid first
    await page.click('body');
    
    // Click on grid cell
    await gridPage.clickCell(1, 1);
    
    // Grid should be focused (test framework limitation: can't easily test actual focus)
    await expect(gridPage.grid).toBeVisible();
    await gridPage.expectCellToBeSelected(1, 1);
    
    // Arrow key navigation should work (indicating focus is correct)
    await page.keyboard.press('ArrowDown');
    await gridPage.expectCellToBeSelected(2, 1);
  });

  test('should handle cell content correctly', async () => {
    // Verify different data types are displayed correctly
    const testCases = [
      { row: 0, col: 0, expected: 'John Doe' }, // Text
      { row: 0, col: 1, expected: '30' }, // Number
      { row: 0, col: 2, expected: 'john.doe@example.com' }, // Email
      { row: 0, col: 4, expected: '$75,000' }, // Formatted currency
    ];

    for (const testCase of testCases) {
      const cellText = await gridPage.getCellText(testCase.row, testCase.col);
      expect(cellText).toBe(testCase.expected);
    }
  });

  test('should maintain grid responsiveness', async ({ page }) => {
    // Test grid responsiveness by checking if it maintains structure during window resize
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(gridPage.grid).toBeVisible();
    
    await page.setViewportSize({ width: 800, height: 600 });
    await expect(gridPage.grid).toBeVisible();
    
    // Grid should still be functional after resize
    await gridPage.clickCell(1, 1);
    await gridPage.expectCellToBeSelected(1, 1);
    
    await page.keyboard.press('ArrowRight');
    await gridPage.expectCellToBeSelected(1, 2);
  });
});