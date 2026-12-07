import React, { useEffect, useRef, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TableSkeleton } from './Skeletons';
import { EmptyState } from './EmptyState';

interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  loading?: boolean;
  density?: 'compact' | 'comfortable';
  virtualized?: boolean;
  stickyFirstColumn?: boolean;
  enableRowSelection?: boolean;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (visibility: VisibilityState) => void;
  onRowClick?: (row: TData) => void;
  mobileCardRender?: (row: TData) => React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  footer?: React.ReactNode;
}

export function DataTable<TData>({
  data,
  columns,
  loading,
  density = 'comfortable',
  virtualized = false,
  stickyFirstColumn = true,
  enableRowSelection = false,
  rowSelection,
  onRowSelectionChange,
  columnVisibility,
  onColumnVisibilityChange,
  onRowClick,
  mobileCardRender,
  emptyTitle,
  emptyDescription,
  emptyAction,
  footer,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [internalSelection, setInternalSelection] = useState<RowSelectionState>({});
  const [internalVisibility, setInternalVisibility] = useState<VisibilityState>({});
  const parentRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRowsRef = useRef(false);
  const firstPageLoad = !hasAnimatedRowsRef.current;

  useEffect(() => {
    if (data.length > 0) {
      hasAnimatedRowsRef.current = true;
    }
  }, [data.length]);

  const resolvedSelection = rowSelection ?? internalSelection;
  const resolvedVisibility = columnVisibility ?? internalVisibility;

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      rowSelection: resolvedSelection,
      columnVisibility: resolvedVisibility,
    },
    enableRowSelection,
    onSortingChange: setSorting,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === 'function' ? updater(resolvedSelection) : updater;
      if (onRowSelectionChange) onRowSelectionChange(next);
      else setInternalSelection(next);
    },
    onColumnVisibilityChange: (updater) => {
      const next = typeof updater === 'function' ? updater(resolvedVisibility) : updater;
      if (onColumnVisibilityChange) onColumnVisibilityChange(next);
      else setInternalVisibility(next);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const rows = table.getRowModel().rows;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => (density === 'compact' ? 40 : 52),
    overscan: 10,
  });

  if (loading) return <TableSkeleton />;

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  const cellPad = density === 'compact' ? 'px-3.5 py-2' : 'px-4 py-3';

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-saas">
      {/* Mobile Stacked Card View */}
      {mobileCardRender && (
        <div className="divide-y divide-[var(--border-subtle)] md:hidden">
          {data.map((item, idx) => (
            <div
              key={idx}
              onClick={() => onRowClick?.(item)}
              style={idx < 10 ? { animationDelay: `${idx * 25}ms` } : undefined}
              className={cn(
                'p-3.5 transition-colors hover:bg-[var(--surface-hover)]',
                onRowClick && 'cursor-pointer',
                idx < 10 && 'animate-table-row-in'
              )}
            >
              {mobileCardRender(item)}
            </div>
          ))}
        </div>
      )}

      {/* Desktop Table View */}
      <div
        ref={parentRef}
        className={cn(
          'max-h-[540px] overflow-auto',
          mobileCardRender ? 'hidden md:block' : 'block'
        )}
      >
        <table className="w-full border-collapse text-left text-[13px] leading-snug">
          <thead className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-2)]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header, colIdx) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      className={cn(
                        'whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]',
                        stickyFirstColumn && colIdx === 0 && 'sticky left-0 z-30 bg-[var(--surface-2)]'
                      )}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex min-h-[26px] items-center gap-1.5 transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:text-[var(--text-primary)]"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                          ) : sorted === 'desc' ? (
                            <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-45" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          {virtualized ? (
            <tbody
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                position: 'relative',
              }}
            >
              {rowVirtualizer.getVirtualItems().map((vRow) => {
                const row = rows[vRow.index];
                return (
                  <tr
                    key={row.id}
                    onClick={() => onRowClick?.(row.original)}
                    style={{
                      position: 'absolute',
                      top: 0,
                      transform: `translateY(${vRow.start}px)`,
                      width: '100%',
                    }}
                    className={cn(
                      'flex items-center border-b border-[var(--border-subtle)] transition-colors hover:bg-[var(--surface-hover)]',
                      onRowClick && 'cursor-pointer'
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className={cn('flex-1 truncate', cellPad)}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          ) : (
            <tbody
              key={
                firstPageLoad
                  ? 'initial'
                  : `${sorting.map((s) => s.id + s.desc).join('-')}-${rows.length}-${rows[0]?.id ?? ''}`
              }
              className={cn(
                'divide-y divide-[var(--border-subtle)]',
                !firstPageLoad && 'animate-table-crossfade'
              )}
            >
              {rows.map((row, idx) => {
                const selected = row.getIsSelected();
                return (
                  <tr
                    key={row.id}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={() => onRowClick?.(row.original)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && onRowClick) onRowClick(row.original);
                    }}
                    style={
                      firstPageLoad && idx < 10
                        ? { animationDelay: `${idx * 22}ms` }
                        : undefined
                    }
                    className={cn(
                      'group transition-colors duration-100 hover:bg-[var(--surface-hover)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none',
                      firstPageLoad && idx < 10 && 'animate-table-row-in',
                      selected && 'bg-[var(--accent-soft)] hover:bg-[var(--accent-soft)]',
                      onRowClick && 'cursor-pointer'
                    )}
                  >
                    {row.getVisibleCells().map((cell, colIdx) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'whitespace-nowrap text-[var(--text-primary)]',
                          cellPad,
                          stickyFirstColumn &&
                            colIdx === 0 &&
                            cn(
                              'sticky left-0 z-10 transition-colors duration-100',
                              selected
                                ? 'bg-[var(--surface-2)]'
                                : 'bg-[var(--surface-card)] group-hover:bg-[var(--surface-hover)]'
                            )
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>
      </div>
      {footer}
    </div>
  );
}
