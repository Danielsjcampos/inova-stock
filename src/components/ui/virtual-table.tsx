"use client";

import React, { useMemo, useRef } from 'react';
import { useVirtualScroll } from '@/lib/performance-utils';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Column<T> {
  key: keyof T;
  header: string;
  width?: number;
  render?: (value: any, item: T) => React.ReactNode;
}

interface VirtualTableProps<T> {
  data: T[];
  columns: Column<T>[];
  itemHeight?: number;
  height?: number;
  className?: string;
  onRowClick?: (item: T) => void;
}

export function VirtualTable<T extends { id: string | number }>({
  data,
  columns,
  itemHeight = 60,
  height = 400,
  className,
  onRowClick
}: VirtualTableProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const {
    visibleItems,
    totalHeight,
    offsetY,
    handleScroll
  } = useVirtualScroll({
    items: data,
    itemHeight,
    containerHeight: height
  });

  const tableStyle = useMemo(() => ({
    height: totalHeight,
    position: 'relative' as const
  }), [totalHeight]);

  const bodyStyle = useMemo(() => ({
    transform: `translateY(${offsetY}px)`,
    position: 'relative' as const
  }), [offsetY]);

  return (
    <div 
      ref={containerRef}
      className={`overflow-auto border rounded-md ${className}`}
      style={{ height }}
      onScroll={handleScroll}
    >
      <div style={tableStyle}>
        <Table>
          <TableHeader className="sticky top-0 bg-background z-10">
            <TableRow>
              {columns.map((column) => (
                <TableHead 
                  key={String(column.key)}
                  style={{ width: column.width }}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody style={bodyStyle}>
            {visibleItems.map((item) => (
              <TableRow 
                key={item.id}
                className={onRowClick ? 'cursor-pointer hover:bg-muted/50' : ''}
                onClick={() => onRowClick?.(item)}
                style={{ height: itemHeight }}
              >
                {columns.map((column) => (
                  <TableCell key={String(column.key)}>
                    {column.render 
                      ? column.render(item[column.key], item)
                      : String(item[column.key] || '')
                    }
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}