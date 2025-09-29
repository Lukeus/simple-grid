import { Page, Locator, expect } from '@playwright/test';

export interface GridCell {
  row: number;
  col: number;
  value?: string;
}

export interface GridSelection {
  startRow: number;
  startColumn: number;
  endRow: number;
  endColumn: number;
}

/**
 * Page Object Model for the Simple Grid component
 * Provides high-level methods to interact with the grid in e2e tests
 */
export class GridPage {
  readonly page: Page;
  readonly grid: Locator;
  readonly gridContainer: Locator;
  readonly headerRow: Locator;
  readonly gridBody: Locator;

  constructor(page: Page) {
    this.page = page;
    this.grid = page.locator('.simple-grid');
    this.gridContainer = page.locator('.simple-grid__container');
    this.headerRow = page.locator('.simple-grid__header-row');
    this.gridBody = page.locator('.simple-grid__body');
  }

  /**
   * Navigate to the basic example page
   */
  async goto(): Promise<void> {
    await this.page.goto('/examples/react-demo.html');
    await this.waitForGridToLoad();
  }

  /**
   * Wait for the grid to be fully loaded and visible
   */
  async waitForGridToLoad(): Promise<void> {
    await expect(this.grid).toBeVisible();
    await expect(this.headerRow).toBeVisible();
    await expect(this.gridBody).toBeVisible();
    
    // Wait for at least one data row to be visible
    await expect(this.page.locator('.simple-grid__row').first()).toBeVisible();
  }

  /**
   * Get a specific cell by row and column index (0-based)
   */
  getCellLocator(row: number, col: number): Locator {
    return this.page.locator(`.simple-grid__row:nth-child(${row + 1}) .simple-grid__cell:nth-child(${col + 1})`);
  }

  /**
   * Get a header cell by column index (0-based)
   */
  getHeaderCellLocator(col: number): Locator {
    return this.page.locator(`.simple-grid__header-cell:nth-child(${col + 1})`);
  }

  /**
   * Click on a specific cell
   */
  async clickCell(row: number, col: number): Promise<void> {
    const cell = this.getCellLocator(row, col);
    await expect(cell).toBeVisible();
    await cell.click();
  }

  /**
   * Double-click on a specific cell to start editing
   */
  async doubleClickCell(row: number, col: number): Promise<void> {
    const cell = this.getCellLocator(row, col);
    await expect(cell).toBeVisible();
    await cell.dblclick();
  }

  /**
   * Get the text content of a specific cell
   */
  async getCellText(row: number, col: number): Promise<string> {
    const cell = this.getCellLocator(row, col);
    await expect(cell).toBeVisible();
    const text = await cell.textContent();
    return text?.trim() || '';
  }

  /**
   * Get the text content of a header cell
   */
  async getHeaderCellText(col: number): Promise<string> {
    const headerCell = this.getHeaderCellLocator(col);
    await expect(headerCell).toBeVisible();
    const text = await headerCell.textContent();
    return text?.trim() || '';
  }

  /**
   * Check if a cell is selected (has the selected CSS class)
   */
  async isCellSelected(row: number, col: number): Promise<boolean> {
    const cell = this.getCellLocator(row, col);
    const classes = await cell.getAttribute('class');
    return classes?.includes('simple-grid__cell--selected') || false;
  }

  /**
   * Select a range of cells by dragging from start to end
   */
  async selectCellRange(startRow: number, startCol: number, endRow: number, endCol: number): Promise<void> {
    const startCell = this.getCellLocator(startRow, startCol);
    const endCell = this.getCellLocator(endRow, endCol);
    
    await expect(startCell).toBeVisible();
    await expect(endCell).toBeVisible();
    
    // Drag from start cell to end cell
    await startCell.dragTo(endCell);
  }

  /**
   * Select a cell range using Shift+Click
   */
  async selectCellRangeWithShift(startRow: number, startCol: number, endRow: number, endCol: number): Promise<void> {
    // First click on start cell
    await this.clickCell(startRow, startCol);
    
    // Then Shift+Click on end cell
    const endCell = this.getCellLocator(endRow, endCol);
    await endCell.click({ modifiers: ['Shift'] });
  }

  /**
   * Use keyboard navigation to move to a specific cell
   */
  async navigateToCell(targetRow: number, targetCol: number, startFromCell?: { row: number; col: number }): Promise<void> {
    // Click on start cell if provided, otherwise assume we're starting from current position
    if (startFromCell) {
      await this.clickCell(startFromCell.row, startFromCell.col);
    }
    
    // Use arrow keys to navigate
    const rowDiff = targetRow - (startFromCell?.row || 0);
    const colDiff = targetCol - (startFromCell?.col || 0);
    
    // Navigate vertically first
    if (rowDiff > 0) {
      for (let i = 0; i < rowDiff; i++) {
        await this.page.keyboard.press('ArrowDown');
      }
    } else if (rowDiff < 0) {
      for (let i = 0; i < Math.abs(rowDiff); i++) {
        await this.page.keyboard.press('ArrowUp');
      }
    }
    
    // Navigate horizontally
    if (colDiff > 0) {
      for (let i = 0; i < colDiff; i++) {
        await this.page.keyboard.press('ArrowRight');
      }
    } else if (colDiff < 0) {
      for (let i = 0; i < Math.abs(colDiff); i++) {
        await this.page.keyboard.press('ArrowLeft');
      }
    }
  }

  /**
   * Copy the current selection using Ctrl+C
   */
  async copySelection(): Promise<void> {
    await this.page.keyboard.press('Meta+c'); // Mac: Meta+c, Windows/Linux: Ctrl+c
  }

  /**
   * Paste to the current selection using Ctrl+V
   */
  async pasteToSelection(): Promise<void> {
    await this.page.keyboard.press('Meta+v'); // Mac: Meta+v, Windows/Linux: Ctrl+v
  }

  /**
   * Cut the current selection using Ctrl+X
   */
  async cutSelection(): Promise<void> {
    await this.page.keyboard.press('Meta+x'); // Mac: Meta+x, Windows/Linux: Ctrl+x
  }

  /**
   * Select all cells using Ctrl+A
   */
  async selectAll(): Promise<void> {
    await this.page.keyboard.press('Meta+a'); // Mac: Meta+a, Windows/Linux: Ctrl+a
  }

  /**
   * Start editing a cell by pressing F2 or Enter
   */
  async startEditingCell(row: number, col: number, key: 'F2' | 'Enter' = 'F2'): Promise<void> {
    await this.clickCell(row, col);
    await this.page.keyboard.press(key);
  }

  /**
   * Type text into the currently editing cell
   */
  async typeInCell(text: string): Promise<void> {
    await this.page.keyboard.type(text);
  }

  /**
   * Cancel editing by pressing Escape
   */
  async cancelEditing(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }

  /**
   * Confirm editing by pressing Enter
   */
  async confirmEditing(): Promise<void> {
    await this.page.keyboard.press('Enter');
  }

  /**
   * Delete cell content using Delete key
   */
  async deleteCellContent(row: number, col: number): Promise<void> {
    await this.clickCell(row, col);
    await this.page.keyboard.press('Delete');
  }

  /**
   * Clear cell content using Backspace key
   */
  async clearCellContent(row: number, col: number): Promise<void> {
    await this.clickCell(row, col);
    await this.page.keyboard.press('Backspace');
  }

  /**
   * Get the current selection info from the demo status display
   */
  async getSelectionInfo(): Promise<string> {
    const selectionInfo = this.page.locator('[data-testid="selection-info"]');
    await expect(selectionInfo).toBeVisible();
    const text = await selectionInfo.textContent();
    return text?.replace('Selection: ', '') || '';
  }

  /**
   * Get the last edit info from the demo status display
   */
  async getLastEditInfo(): Promise<string | null> {
    const editInfo = this.page.locator('[data-testid="edit-info"]');
    try {
      await expect(editInfo).toBeVisible({ timeout: 1000 });
      const text = await editInfo.textContent();
      return text?.replace('Last Edit: ', '') || null;
    } catch {
      return null;
    }
  }

  /**
   * Get clipboard operation info from the demo status display
   */
  async getClipboardInfo(): Promise<string | null> {
    const clipboardInfo = this.page.locator('[data-testid="clipboard-info"]');
    try {
      await expect(clipboardInfo).toBeVisible({ timeout: 1000 });
      const text = await clipboardInfo.textContent();
      return text?.replace('Clipboard: ', '') || null;
    } catch {
      return null;
    }
  }

  /**
   * Wait for a specific status message to appear
   */
  async waitForStatusMessage(type: 'edit' | 'clipboard', expectedMessage: string, timeout = 5000): Promise<void> {
    const selector = type === 'edit' ? '[data-testid="edit-info"]' : '[data-testid="clipboard-info"]';
    const statusElement = this.page.locator(selector);
    
    await expect(statusElement).toBeVisible({ timeout });
    await expect(statusElement).toContainText(expectedMessage, { timeout });
  }

  /**
   * Get the total number of rows in the grid
   */
  async getRowCount(): Promise<number> {
    const rows = this.page.locator('.simple-grid__row');
    return await rows.count();
  }

  /**
   * Get the total number of columns in the grid
   */
  async getColumnCount(): Promise<number> {
    const headerCells = this.page.locator('.simple-grid__header-cell');
    return await headerCells.count();
  }

  /**
   * Assert that a cell has specific text content
   */
  async expectCellToHaveText(row: number, col: number, expectedText: string): Promise<void> {
    const cell = this.getCellLocator(row, col);
    await expect(cell).toContainText(expectedText);
  }

  /**
   * Assert that a cell is selected
   */
  async expectCellToBeSelected(row: number, col: number): Promise<void> {
    const isSelected = await this.isCellSelected(row, col);
    expect(isSelected).toBe(true);
  }

  /**
   * Assert that a cell is not selected
   */
  async expectCellNotToBeSelected(row: number, col: number): Promise<void> {
    const isSelected = await this.isCellSelected(row, col);
    expect(isSelected).toBe(false);
  }

  /**
   * Check if a cell is currently visible in the viewport
   */
  async isCellVisible(row: number, col: number): Promise<boolean> {
    const cell = this.getCellLocator(row, col);
    try {
      await expect(cell).toBeInViewport({ timeout: 1000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Assert that a cell is visible in the viewport after navigation
   */
  async expectCellToBeVisible(row: number, col: number): Promise<void> {
    const cell = this.getCellLocator(row, col);
    await expect(cell).toBeInViewport();
  }

  /**
   * Get the current scroll position of the grid body
   */
  async getScrollPosition(): Promise<{ scrollTop: number; scrollLeft: number }> {
    const scrollInfo = await this.gridBody.evaluate((element) => {
      return {
        scrollTop: element.scrollTop,
        scrollLeft: element.scrollLeft
      };
    });
    return scrollInfo;
  }

  /**
   * Get viewport dimensions and scroll limits
   */
  async getViewportInfo(): Promise<{
    clientWidth: number;
    clientHeight: number;
    scrollWidth: number;
    scrollHeight: number;
    maxScrollTop: number;
    maxScrollLeft: number;
  }> {
    const viewportInfo = await this.gridBody.evaluate((element) => {
      const maxScrollTop = element.scrollHeight - element.clientHeight;
      const maxScrollLeft = element.scrollWidth - element.clientWidth;
      return {
        clientWidth: element.clientWidth,
        clientHeight: element.clientHeight,
        scrollWidth: element.scrollWidth,
        scrollHeight: element.scrollHeight,
        maxScrollTop: Math.max(0, maxScrollTop),
        maxScrollLeft: Math.max(0, maxScrollLeft)
      };
    });
    return viewportInfo;
  }

  /**
   * Assert that navigation to a cell results in proper scrolling
   */
  async expectCellToBeVisibleAfterNavigation(row: number, col: number, description: string): Promise<void> {
    const cell = this.getCellLocator(row, col);
    
    // First check if cell is selected
    await this.expectCellToBeSelected(row, col);
    
    // Then check if it's visible in viewport with a reasonable timeout
    await expect(cell).toBeInViewport({ timeout: 2000 });
    
    // Additional check: ensure the cell is not just barely visible
    const isFullyVisible = await this.isCellFullyVisible(row, col);
    expect(isFullyVisible).toBe(true);
  }

  /**
   * Check if a cell is fully visible (not partially cut off) in the viewport
   */
  async isCellFullyVisible(row: number, col: number): Promise<boolean> {
    const cell = this.getCellLocator(row, col);
    const cellBox = await cell.boundingBox();
    if (!cellBox) return false;

    const viewportInfo = await this.gridBody.boundingBox();
    if (!viewportInfo) return false;

    // Check if cell is fully within the viewport bounds
    const fullyVisible = (
      cellBox.x >= viewportInfo.x &&
      cellBox.y >= viewportInfo.y &&
      cellBox.x + cellBox.width <= viewportInfo.x + viewportInfo.width &&
      cellBox.y + cellBox.height <= viewportInfo.y + viewportInfo.height
    );

    return fullyVisible;
  }

  /**
   * Navigate to last row using keyboard shortcuts and verify visibility
   */
  async navigateToLastRowAndVerifyVisibility(): Promise<{ row: number; col: number }> {
    const rowCount = await this.getRowCount();
    const colCount = await this.getColumnCount();
    const lastRow = rowCount - 1;
    const lastCol = colCount - 1;

    // Start from first cell
    await this.clickCell(0, 0);
    
    // Use Ctrl+End to go to last cell
    await this.page.keyboard.press('Meta+End');
    
    // Verify we're at the last cell and it's visible
    await this.expectCellToBeVisibleAfterNavigation(lastRow, lastCol, 'Navigate to last cell with Ctrl+End');
    
    return { row: lastRow, col: lastCol };
  }

  /**
   * Test navigation to last row using arrow keys from second-to-last row
   */
  async testLastRowNavigationWithArrowKeys(): Promise<void> {
    const rowCount = await this.getRowCount();
    const lastRow = rowCount - 1;
    const secondToLastRow = lastRow - 1;

    // Navigate to second-to-last row, first column
    await this.clickCell(secondToLastRow, 0);
    await this.expectCellToBeSelected(secondToLastRow, 0);

    // Press Arrow Down to go to last row
    await this.page.keyboard.press('ArrowDown');
    
    // Verify last row is selected and visible
    await this.expectCellToBeVisibleAfterNavigation(lastRow, 0, 'Navigate to last row with Arrow Down');
  }

  /**
   * Test Page Down navigation to ensure last rows are reachable
   */
  async testPageDownToLastRow(): Promise<void> {
    const rowCount = await this.getRowCount();
    const lastRow = rowCount - 1;

    // Start from first row
    await this.clickCell(0, 0);
    
    // Use Page Down repeatedly to reach near the end
    let currentRow = 0;
    while (currentRow < lastRow - 5) { // Stop a few rows before the end
      await this.page.keyboard.press('PageDown');
      // Get current position to avoid infinite loop
      const selectionInfo = await this.getSelectionInfo();
      const match = selectionInfo.match(/Cell \((\d+), \d+\)/);
      const newRow = match ? parseInt(match[1]) : currentRow;
      
      if (newRow === currentRow) {
        // If we're not moving, we've reached the limit
        break;
      }
      currentRow = newRow;
    }

    // Now use arrow keys to navigate to the actual last row
    while (currentRow < lastRow) {
      await this.page.keyboard.press('ArrowDown');
      currentRow++;
    }

    // Verify we reached the last row and it's visible
    await this.expectCellToBeVisibleAfterNavigation(lastRow, 0, 'Navigate to last row with Page Down + Arrow Down');
  }
}
