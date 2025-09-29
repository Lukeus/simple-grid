import { CellValue, GridData, GridSelection, GridColumn } from '@/types';
import { formatCellValue } from './index';

export interface ClipboardData {
  data: CellValue[][];
  selection: GridSelection;
  timestamp: number;
}

/**
 * Copies data to clipboard in multiple formats
 */
export async function copyToClipboard(
  gridData: GridData,
  columns: GridColumn[],
  selection: GridSelection
): Promise<ClipboardData> {
  const { startRow, startColumn, endRow, endColumn } = selection;
  const minRow = Math.min(startRow, endRow);
  const maxRow = Math.max(startRow, endRow);
  const minCol = Math.min(startColumn, endColumn);
  const maxCol = Math.max(startColumn, endColumn);

  // Extract data from selection
  const data: CellValue[][] = [];

  for (let row = minRow; row <= maxRow; row++) {
    const rowData: CellValue[] = [];
    for (let col = minCol; col <= maxCol; col++) {
      const gridRow = gridData[row];
      const column = columns[col];

      if (gridRow && column) {
        const cell = gridRow.cells[column.id];
        rowData.push(cell?.value ?? null);
      } else {
        rowData.push(null);
      }
    }
    data.push(rowData);
  }

  // Create clipboard data object
  const clipboardData: ClipboardData = {
    data,
    selection,
    timestamp: Date.now(),
  };

  // Prepare different formats for clipboard
  const textData = formatAsText(data, columns.slice(minCol, maxCol + 1));
  const htmlData = formatAsHTML(data, columns.slice(minCol, maxCol + 1));
  const jsonData = JSON.stringify(clipboardData);

  // Write to clipboard using modern API if available
  if (navigator.clipboard && navigator.clipboard.write) {
    const clipboardItems = [
      new ClipboardItem({
        'text/plain': new Blob([textData], { type: 'text/plain' }),
        'text/html': new Blob([htmlData], { type: 'text/html' }),
        'application/json': new Blob([jsonData], { type: 'application/json' }),
      }),
    ];

    await navigator.clipboard.write(clipboardItems);
  } else {
    // Fallback for older browsers
    await navigator.clipboard.writeText(textData);
  }

  return clipboardData;
}

/**
 * Reads data from clipboard and parses it
 */
export async function readFromClipboard(): Promise<{
  data: CellValue[][];
  format: 'text' | 'html' | 'json';
}> {
  try {
    // Try to read different formats
    if (navigator.clipboard && navigator.clipboard.read) {
      const clipboardItems = await navigator.clipboard.read();

      for (const item of clipboardItems) {
        // Try JSON format first (our custom format)
        if (item.types.includes('application/json')) {
          const blob = await item.getType('application/json');
          const text = await blob.text();
          const parsed = JSON.parse(text) as ClipboardData;
          return {
            data: parsed.data,
            format: 'json',
          };
        }

        // Try HTML format
        if (item.types.includes('text/html')) {
          const blob = await item.getType('text/html');
          const html = await blob.text();
          return {
            data: parseHTMLTable(html),
            format: 'html',
          };
        }

        // Fallback to plain text
        if (item.types.includes('text/plain')) {
          const blob = await item.getType('text/plain');
          const text = await blob.text();
          return {
            data: parseTextData(text),
            format: 'text',
          };
        }
      }
    }

    // Fallback for older browsers
    const text = await navigator.clipboard.readText();
    return {
      data: parseTextData(text),
      format: 'text',
    };
  } catch (error) {
    console.warn('Failed to read from clipboard:', error);
    throw new Error('Failed to read clipboard data');
  }
}

/**
 * Formats data as tab-separated text (Excel-compatible)
 */
function formatAsText(data: CellValue[][], columns: GridColumn[]): string {
  return data
    .map(row =>
      row
        .map((value, index) => {
          const column = columns[index];
          return formatCellValue(value, column?.type);
        })
        .join('\t')
    )
    .join('\n');
}

/**
 * Formats data as HTML table
 */
function formatAsHTML(data: CellValue[][], columns: GridColumn[]): string {
  const rows = data
    .map(row => {
      const cells = row
        .map((value, index) => {
          const column = columns[index];
          const formatted = formatCellValue(value, column?.type);
          return `<td>${escapeHTML(formatted)}</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  return `<table>${rows}</table>`;
}

/**
 * Parses tab-separated text data
 */
function parseTextData(text: string): CellValue[][] {
  return text
    .split('\n')
    .filter(line => line.trim())
    .map(line =>
      line.split('\t').map(cell => {
        const trimmed = cell.trim();

        // Try to parse as number
        if (trimmed && !isNaN(Number(trimmed))) {
          return Number(trimmed);
        }

        // Check for boolean
        if (trimmed.toLowerCase() === 'true') return true;
        if (trimmed.toLowerCase() === 'false') return false;

        // Return as string
        return trimmed || null;
      })
    );
}

/**
 * Parses HTML table data
 */
function parseHTMLTable(html: string): CellValue[][] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const rows = doc.querySelectorAll('tr');

  return Array.from(rows).map(row => {
    const cells = row.querySelectorAll('td, th');
    return Array.from(cells).map(cell => {
      const text = cell.textContent?.trim() || '';

      // Try to parse as number
      if (text && !isNaN(Number(text))) {
        return Number(text);
      }

      // Check for boolean
      if (text.toLowerCase() === 'true') return true;
      if (text.toLowerCase() === 'false') return false;

      return text || null;
    });
  });
}

/**
 * Escapes HTML characters
 */
function escapeHTML(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Validates if paste data can fit in the target area
 */
export function validatePasteArea(
  pasteData: CellValue[][],
  targetSelection: GridSelection,
  gridData: GridData,
  columns: GridColumn[]
): {
  isValid: boolean;
  adjustedSelection?: GridSelection;
  errors: string[];
} {
  const errors: string[] = [];
  const pasteRows = pasteData.length;
  const pasteCols = pasteData[0]?.length || 0;

  const { startRow, startColumn } = targetSelection;
  const maxRow = startRow + pasteRows - 1;
  const maxCol = startColumn + pasteCols - 1;

  // Check if paste area fits within grid bounds
  if (maxRow >= gridData.length) {
    errors.push(
      `Paste data extends beyond available rows (${maxRow + 1} > ${gridData.length})`
    );
  }

  if (maxCol >= columns.length) {
    errors.push(
      `Paste data extends beyond available columns (${maxCol + 1} > ${columns.length})`
    );
  }

  // Check for readonly cells in paste area
  for (
    let row = startRow;
    row <= Math.min(maxRow, gridData.length - 1);
    row++
  ) {
    for (
      let col = startColumn;
      col <= Math.min(maxCol, columns.length - 1);
      col++
    ) {
      const gridRow = gridData[row];
      const column = columns[col];

      if (gridRow && column) {
        const cell = gridRow.cells[column.id];
        if (cell?.readonly || column.readonly) {
          errors.push(`Cell at (${row}, ${col}) is readonly`);
        }
      }
    }
  }

  const isValid = errors.length === 0;
  const adjustedSelection: GridSelection = {
    startRow,
    startColumn,
    endRow: Math.min(maxRow, gridData.length - 1),
    endColumn: Math.min(maxCol, columns.length - 1),
  };

  return {
    isValid,
    adjustedSelection,
    errors,
  };
}

/**
 * Applies paste data to grid
 */
export function applyPasteData(
  pasteData: CellValue[][],
  targetSelection: GridSelection,
  gridData: GridData,
  columns: GridColumn[],
  updateCell: (row: number, col: number, value: CellValue) => void
): GridSelection {
  const { startRow, startColumn } = targetSelection;
  const pasteRows = pasteData.length;
  const pasteCols = pasteData[0]?.length || 0;

  let actualEndRow = startRow;
  let actualEndCol = startColumn;

  for (let pasteRow = 0; pasteRow < pasteRows; pasteRow++) {
    const targetRow = startRow + pasteRow;
    if (targetRow >= gridData.length) break;

    for (let pasteCol = 0; pasteCol < pasteCols; pasteCol++) {
      const targetCol = startColumn + pasteCol;
      if (targetCol >= columns.length) break;

      const value = pasteData[pasteRow][pasteCol];
      updateCell(targetRow, targetCol, value);

      actualEndRow = Math.max(actualEndRow, targetRow);
      actualEndCol = Math.max(actualEndCol, targetCol);
    }
  }

  return {
    startRow,
    startColumn,
    endRow: actualEndRow,
    endColumn: actualEndCol,
  };
}
