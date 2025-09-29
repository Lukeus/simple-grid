import { useState, useEffect, useCallback, useRef, useMemo } from 'react';

export interface VirtualScrollConfig {
  // Row configuration
  totalRows: number;
  rowHeight: number | ((index: number) => number);
  estimatedRowHeight?: number;

  // Column configuration
  totalColumns?: number;
  columnWidths?: number[];
  estimatedColumnWidth?: number;

  // Viewport configuration
  containerWidth: number;
  containerHeight: number;

  // Performance tuning
  overscan?: number;
  scrollSensitivity?: number;
  enableHorizontalVirtualization?: boolean;
  bufferSize?: number;

  // Dynamic sizing
  enableDynamicRowHeight?: boolean;
  enableDynamicColumnWidth?: boolean;
}

export interface VirtualItem {
  index: number;
  start: number;
  size: number;
  end: number;
}

export interface VirtualRange {
  start: number;
  end: number;
  startIndex: number;
  endIndex: number;
}

export interface VirtualScrollState {
  // Vertical scrolling
  verticalRange: VirtualRange;
  visibleRows: VirtualItem[];
  totalHeight: number;
  scrollTop: number;

  // Horizontal scrolling (optional)
  horizontalRange?: VirtualRange;
  visibleColumns?: VirtualItem[];
  totalWidth?: number;
  scrollLeft?: number;

  // Measurements
  measurements: Map<number, number>;
  estimatedTotalSize: number;
}

class VirtualScrollEngine {
  private itemSizeCache = new Map<number, number>();
  private totalMeasuredSize = 0;
  private lastMeasuredIndex = -1;

  constructor(private config: VirtualScrollConfig) {}

  updateConfig(newConfig: Partial<VirtualScrollConfig>) {
    Object.assign(this.config, newConfig);
    // Clear cache if row count changes significantly
    if (
      newConfig.totalRows !== undefined &&
      Math.abs(newConfig.totalRows - this.config.totalRows) > 1000
    ) {
      this.itemSizeCache.clear();
      this.lastMeasuredIndex = -1;
      this.totalMeasuredSize = 0;
    }
  }

  getItemSize(index: number): number {
    const cached = this.itemSizeCache.get(index);
    if (cached !== undefined) return cached;

    if (typeof this.config.rowHeight === 'function') {
      const size = this.config.rowHeight(index);
      this.itemSizeCache.set(index, size);
      return size;
    }

    return typeof this.config.rowHeight === 'number'
      ? this.config.rowHeight
      : 32;
  }

  getItemOffset(index: number): number {
    if (index === 0) return 0;

    let offset = 0;

    // Use cached measurements up to lastMeasuredIndex
    if (this.lastMeasuredIndex >= 0) {
      offset = this.totalMeasuredSize;
      const startIndex = Math.min(index, this.lastMeasuredIndex + 1);

      for (let i = this.lastMeasuredIndex + 1; i < startIndex; i++) {
        const size = this.getItemSize(i);
        this.itemSizeCache.set(i, size);
        offset += size;
      }

      if (index > this.lastMeasuredIndex) {
        this.lastMeasuredIndex = index - 1;
        this.totalMeasuredSize = offset;
      }

      for (let i = startIndex; i < index; i++) {
        offset += this.getItemSize(i);
      }
    } else {
      // Calculate from scratch
      for (let i = 0; i < index; i++) {
        offset += this.getItemSize(i);
      }
    }

    return offset;
  }

  getTotalSize(): number {
    const { totalRows } = this.config;

    if (this.lastMeasuredIndex >= totalRows - 1) {
      return this.totalMeasuredSize;
    }

    let measuredSize = this.totalMeasuredSize;
    let estimatedSize = 0;

    if (this.lastMeasuredIndex >= 0) {
      const remainingItems = totalRows - this.lastMeasuredIndex - 1;
      const averageSize = this.totalMeasuredSize / (this.lastMeasuredIndex + 1);
      estimatedSize = remainingItems * averageSize;
    } else {
      const estimatedRowHeight =
        this.config.estimatedRowHeight ||
        (typeof this.config.rowHeight === 'number'
          ? this.config.rowHeight
          : 32);
      estimatedSize = totalRows * estimatedRowHeight;
    }

    return measuredSize + estimatedSize;
  }

  findNearestItem(offset: number): number {
    const { totalRows } = this.config;

    if (offset <= 0) return 0;
    if (offset >= this.getTotalSize()) return Math.max(0, totalRows - 1);

    // Binary search for the item
    let low = 0;
    let high = totalRows - 1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const midOffset = this.getItemOffset(mid);
      const midSize = this.getItemSize(mid);

      if (midOffset <= offset && offset < midOffset + midSize) {
        return mid;
      } else if (midOffset > offset) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    }

    return Math.min(low, totalRows - 1);
  }

  getVisibleRange(
    scrollTop: number,
    containerHeight: number,
    overscan = 3
  ): VirtualRange {
    const { totalRows } = this.config;

    // Find start item
    const startIndex = this.findNearestItem(scrollTop);
    const start = this.getItemOffset(startIndex);

    // Find end item
    const endOffset = scrollTop + containerHeight;
    let endIndex = startIndex;
    let currentOffset = start;

    while (endIndex < totalRows - 1 && currentOffset < endOffset) {
      endIndex++;
      currentOffset += this.getItemSize(endIndex);
    }

    // Apply overscan
    const overscanStart = Math.max(0, startIndex - overscan);
    const overscanEnd = Math.min(totalRows - 1, endIndex + overscan);

    return {
      start: this.getItemOffset(overscanStart),
      end:
        currentOffset + (overscanEnd - endIndex) * this.getItemSize(endIndex),
      startIndex: overscanStart,
      endIndex: overscanEnd,
    };
  }

  getVisibleItems(range: VirtualRange): VirtualItem[] {
    const items: VirtualItem[] = [];

    for (let i = range.startIndex; i <= range.endIndex; i++) {
      const start = this.getItemOffset(i);
      const size = this.getItemSize(i);

      items.push({
        index: i,
        start,
        size,
        end: start + size,
      });
    }

    return items;
  }

  scrollToIndex(
    index: number,
    align: 'start' | 'center' | 'end' | 'auto' = 'auto'
  ): number {
    const { containerHeight } = this.config;
    const itemOffset = this.getItemOffset(index);
    const itemSize = this.getItemSize(index);

    switch (align) {
      case 'start':
        return itemOffset;
      case 'end':
        return itemOffset - containerHeight + itemSize;
      case 'center':
        return itemOffset - (containerHeight - itemSize) / 2;
      case 'auto':
      default: {
        const currentScrollTop = 0; // This would come from the component
        if (itemOffset < currentScrollTop) {
          return itemOffset;
        } else if (itemOffset + itemSize > currentScrollTop + containerHeight) {
          return itemOffset - containerHeight + itemSize;
        }
        return currentScrollTop;
      }
    }
  }
}

export function useVirtualScrolling(config: VirtualScrollConfig): {
  virtualState: VirtualScrollState;
  scrollElementProps: {
    style: React.CSSProperties;
    onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  };
  containerProps: {
    style: React.CSSProperties;
  };
  scrollTo: (offset: number) => void;
  scrollToIndex: (
    index: number,
    align?: 'start' | 'center' | 'end' | 'auto'
  ) => void;
  measureItem: (index: number, size: number) => void;
  resetAfterIndex: (index: number, shouldForceUpdate?: boolean) => void;
} {
  const engineRef = useRef<VirtualScrollEngine>();
  const scrollElementRef = useRef<HTMLDivElement>(null);
  const [forceUpdateCount, setForceUpdateCount] = useState(0);

  const [scrollState, setScrollState] = useState({
    scrollTop: 0,
    scrollLeft: 0,
  });

  // Initialize engine
  if (!engineRef.current) {
    engineRef.current = new VirtualScrollEngine(config);
  }

  // Update engine config when props change
  useEffect(() => {
    engineRef.current?.updateConfig(config);
  }, [config]);

  // Calculate virtual state
  const virtualState = useMemo(() => {
    const engine = engineRef.current!;
    const { containerHeight, overscan = 3 } = config;

    // Vertical virtualization
    const verticalRange = engine.getVisibleRange(
      scrollState.scrollTop,
      containerHeight,
      overscan
    );
    const visibleRows = engine.getVisibleItems(verticalRange);
    const totalHeight = engine.getTotalSize();

    const state: VirtualScrollState = {
      verticalRange,
      visibleRows,
      totalHeight,
      scrollTop: scrollState.scrollTop,
      measurements: engine['itemSizeCache'],
      estimatedTotalSize: totalHeight,
    };

    // Horizontal virtualization (if enabled)
    if (
      config.enableHorizontalVirtualization &&
      config.totalColumns &&
      config.columnWidths
    ) {
      // TODO: Implement horizontal virtualization
      state.totalWidth = config.columnWidths.reduce(
        (sum, width) => sum + width,
        0
      );
      state.scrollLeft = scrollState.scrollLeft;
    }

    return state;
  }, [config, scrollState, forceUpdateCount]);

  // Scroll handler with throttling
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollLeft } = e.currentTarget;

      // Clear previous timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // Update scroll position immediately for responsiveness
      setScrollState({ scrollTop, scrollLeft });

      // Throttle expensive calculations
      scrollTimeoutRef.current = setTimeout(() => {
        // Force recalculation if needed
        setForceUpdateCount(c => c + 1);
      }, config.scrollSensitivity || 16); // ~60fps
    },
    [config.scrollSensitivity]
  );

  // Scroll to specific offset
  const scrollTo = useCallback((offset: number) => {
    if (scrollElementRef.current) {
      scrollElementRef.current.scrollTop = offset;
    }
  }, []);

  // Scroll to specific index
  const scrollToIndex = useCallback(
    (index: number, align: 'start' | 'center' | 'end' | 'auto' = 'auto') => {
      const engine = engineRef.current!;
      const targetScrollTop = engine.scrollToIndex(index, align);
      scrollTo(targetScrollTop);
    },
    [scrollTo]
  );

  // Measure item size (for dynamic sizing)
  const measureItem = useCallback((index: number, size: number) => {
    const engine = engineRef.current!;
    const currentSize = engine.getItemSize(index);

    if (currentSize !== size) {
      engine['itemSizeCache'].set(index, size);
      setForceUpdateCount(c => c + 1);
    }
  }, []);

  // Reset measurements after index
  const resetAfterIndex = useCallback(
    (index: number, shouldForceUpdate = true) => {
      const engine = engineRef.current!;

      // Clear cache from index onwards
      for (const [cachedIndex] of engine['itemSizeCache']) {
        if (cachedIndex >= index) {
          engine['itemSizeCache'].delete(cachedIndex);
        }
      }

      if (shouldForceUpdate) {
        setForceUpdateCount(c => c + 1);
      }
    },
    []
  );

  // Cleanup
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    virtualState,
    scrollElementProps: {
      style: {
        height: config.containerHeight,
        width: config.containerWidth,
        overflow: 'auto',
        willChange: 'scroll-position',
      },
      onScroll: handleScroll,
    },
    containerProps: {
      style: {
        height: virtualState.totalHeight,
        width: virtualState.totalWidth || '100%',
        position: 'relative',
      },
    },
    scrollTo,
    scrollToIndex,
    measureItem,
    resetAfterIndex,
  };
}
