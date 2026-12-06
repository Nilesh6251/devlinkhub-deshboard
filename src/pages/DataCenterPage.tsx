import React, { useEffect, useMemo, useState } from 'react';
import type { ColumnDef, RowSelectionState, VisibilityState } from '@tanstack/react-table';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { AnimatePresence, m } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Clock,
  Columns3,
  Download,
  FileSpreadsheet,
  Mail,
  Rows3,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { DataTable } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { StatusChip } from '@/components/ui/StatusChip';
import { Avatar } from '@/components/ui/Avatar';
import { Drawer } from '@/components/ui/Drawer';
import { ConfirmDialog } from '@/components/ui/Modal';
import { MotionCard, MotionDropdown, MotionItem, MotionStack } from '@/components/motion';
import { CopyButton } from '@/components/shared/CopyButton';
import { TooltipText } from '@/components/shared/TooltipText';
import { showUndoToast } from '@/components/shared/UndoToast';
import { useDebouncedValue, useParticipantsQuery } from '@/hooks/useDashboardData';
import { FIXED_INITIATIVE } from '@/data/config';
import { REDUCED_FADE_VARIANTS, slideUp, useMotionPrefs } from '@/lib/motion';
import type { ParticipantRecord } from '@/types';
import { cn, downloadCSV, downloadXLSX } from '@/lib/utils';

type SavedView = 'All' | 'Verified Only' | 'Pending Review';

export const DataCenterPage: React.FC = () => {
  const { reduced } = useMotionPrefs();
  const { data = [], isLoading } = useParticipantsQuery(FIXED_INITIATIVE.id);

  const [records, setRecords] = useState<ParticipantRecord[]>([]);
  useEffect(() => {
    if (data.length > 0 && records.length === 0) setRecords(data);
  }, [data, records.length]);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 200);
  const [savedView, setSavedView] = useState<SavedView>('All');
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [activeRow, setActiveRow] = useState<ParticipantRecord | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    setRowSelection({});
  }, [page, pageSize, savedView, debouncedSearch]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return records.filter((r) => {
      const matchesView =
        savedView === 'All' ||
        (savedView === 'Verified Only' && r.status === 'Verified') ||
        (savedView === 'Pending Review' && r.status === 'Pending');
      const matchesSearch =
        !q ||
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.college.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q);
      return matchesView && matchesSearch;
    });
  }, [records, savedView, debouncedSearch]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const selectedIndices = Object.keys(rowSelection).filter((k) => rowSelection[k]);
  const selectedCount = selectedIndices.length;

  const columns = useMemo<ColumnDef<ParticipantRecord, unknown>[]>(
    () => [
      {
        id: 'select',
        enableSorting: false,
        header: ({ table }) => (
          <Checkbox.Root
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
            aria-label="Select all rows"
            className={cn('flex', 'h-4', 'w-4', 'items-center', 'justify-center', 'rounded', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-card)]', 'data-[state=checked]:border-[#0A0A0A]', 'data-[state=checked]:bg-[#0A0A0A]')}
          >
            <Checkbox.Indicator>
              <Check className={cn('h-3', 'w-3', 'text-white')} />
            </Checkbox.Indicator>
          </Checkbox.Root>
        ),
        cell: ({ row }) => (
          <div onClick={(e) => e.stopPropagation()}>
            <Checkbox.Root
              checked={row.getIsSelected()}
              onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
              aria-label={`Select ${row.original.fullName}`}
              className={cn('flex', 'h-4', 'w-4', 'items-center', 'justify-center', 'rounded', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-card)]', 'data-[state=checked]:border-[#0A0A0A]', 'data-[state=checked]:bg-[#0A0A0A]')}
            >
              <Checkbox.Indicator>
                <Check className={cn('h-3', 'w-3', 'text-white')} />
              </Checkbox.Indicator>
            </Checkbox.Root>
          </div>
        ),
      },
      {
        accessorKey: 'fullName',
        header: 'Builder',
        cell: ({ row }) => (
          <div className={cn('flex', 'items-center', 'gap-2.5')}>
            <Avatar name={row.original.fullName} size="sm" />
            <div>
              <p className={cn('font-semibold', 'text-[var(--text-primary)]')}>{row.original.fullName}</p>
              <p className={cn('text-[12px]', 'text-[var(--text-muted)]')}>
                @{row.original.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '_')} · {row.original.id}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const st = row.original.status;
          const Icon = st === 'Verified' ? CheckCircle2 : st === 'Pending' ? Clock : XCircle;
          return (
            <span className={cn('inline-flex', 'items-center', 'gap-1.5')}>
              <Icon
                className={cn(
                  'h-4 w-4',
                  st === 'Verified'
                    ? 'text-[#1F7A3D]'
                    : st === 'Pending'
                      ? 'text-[#A15C00]'
                      : 'text-[#B42318]'
                )}
              />
              <StatusChip
                label={st}
                tone={st === 'Verified' ? 'success' : st === 'Pending' ? 'warning' : 'danger'}
              />
            </span>
          );
        },
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => (
          <div className={cn('flex', 'items-center', 'gap-1')}>
            <TooltipText text={row.original.email} className="max-w-[190px]" />
            <CopyButton value={row.original.email} label="Copy email" />
          </div>
        ),
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ row }) => <span className="tabular-nums">{row.original.phone}</span>,
      },
      {
        accessorKey: 'college',
        header: 'College',
        cell: ({ row }) => <TooltipText text={row.original.college} className="max-w-[200px]" />,
      },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'registeredOn', header: 'Registered On' },
    ],
    []
  );

  const handleBulkVerify = () => {
    const selectedIds = new Set(
      selectedIndices
        .map((idx) => paginated[Number(idx)]?.id)
        .filter((id): id is string => Boolean(id))
    );
    setRecords((prev) =>
      prev.map((r) => (selectedIds.has(r.id) ? { ...r, status: 'Verified' } : r))
    );
    setRowSelection({});
    toast.success(`Verified ${selectedIds.size} builder(s)`);
  };

  const handleBulkDelete = () => {
    const selectedIds = new Set(
      selectedIndices
        .map((idx) => paginated[Number(idx)]?.id)
        .filter((id): id is string => Boolean(id))
    );
    const snapshot = [...records];
    setRecords((prev) => prev.filter((r) => !selectedIds.has(r.id)));
    setRowSelection({});
    showUndoToast(`Removed ${selectedIds.size} record(s)`, () => {
      setRecords(snapshot);
    });
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRow || !noteInput.trim()) return;
    const note = noteInput.trim();
    setRecords((prev) =>
      prev.map((r) =>
        r.id === activeRow.id ? { ...r, notes: [...r.notes, note] } : r
      )
    );
    setActiveRow((prev) => (prev ? { ...prev, notes: [...prev.notes, note] } : null));
    setNoteInput('');
    toast.success('Note added to builder profile');
  };

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Builders"
        subtitle="Master builder registry with saved filter views, density modes, and instant CSV/XLSX export."
        nextStep="Click any builder row to inspect GitHub handle & skills."
        secondaryActions={
          <GradientButton
            variant="outline"
            onClick={async () => {
              await downloadXLSX(
                'devlinkhub-participants.xlsx',
                'Participants',
                filtered.map((r) => ({
                  ID: r.id,
                  Name: r.fullName,
                  Status: r.status,
                  Email: r.email,
                  Phone: r.phone,
                  College: r.college,
                  City: r.city,
                  RegisteredOn: r.registeredOn,
                }))
              );
              toast.success('Exported Excel (.xlsx) workbook');
            }}
          >
            <FileSpreadsheet className={cn('h-4', 'w-4')} />
            Export XLSX
          </GradientButton>
        }
        action={
          <GradientButton
            onClick={() => {
              downloadCSV(
                'devlinkhub-participants.csv',
                ['ID', 'Name', 'Status', 'Email', 'Phone', 'College', 'City'],
                filtered.map((r) => [
                  r.id,
                  r.fullName,
                  r.status,
                  r.email,
                  r.phone,
                  r.college,
                  r.city,
                ])
              );
              toast.success(`Exported ${filtered.length} records to CSV`);
            }}
          >
            <Download className={cn('h-4', 'w-4')} />
            Export CSV
          </GradientButton>
        }
      />

      {/* Toolbar */}
      <MotionCard interactive={false} className={cn('data-card', 'flex', 'flex-col', 'gap-3', 'p-3.5', 'shadow-card-light', 'dark:shadow-card-dark', 'lg:flex-row', 'lg:items-center', 'lg:justify-between')}>
        <div className={cn('flex', 'flex-wrap', 'items-center', 'gap-2.5')}>
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search name, email, college, city..."
            className={cn('w-full', 'sm:w-72')}
          />

          <div className={cn('flex', 'flex-wrap', 'gap-1.5')}>
            {(['All', 'Verified Only', 'Pending Review'] as SavedView[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setSavedView(v);
                  setPage(1);
                }}
                className={cn(
                  'min-h-[38px] rounded-xl px-3 text-[13px] font-semibold transition',
                  savedView === v
                    ? 'bg-gradient-to-r from-[#0A0A0A] to-[#52525B] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-primary)]'
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className={cn('flex', 'flex-wrap', 'items-center', 'gap-2')}>
          <GradientButton
            variant="outline"
            size="sm"
            onClick={() =>
              setDensity((d) => (d === 'comfortable' ? 'compact' : 'comfortable'))
            }
          >
            <Rows3 className={cn('h-4', 'w-4')} />
            Density: {density === 'comfortable' ? 'Comfortable' : 'Compact'}
          </GradientButton>

          <DropdownMenu.Root open={columnsOpen} onOpenChange={setColumnsOpen}>
            <DropdownMenu.Trigger asChild>
              <GradientButton variant="outline" size="sm">
                <Columns3 className={cn('h-4', 'w-4')} />
                Columns
              </GradientButton>
            </DropdownMenu.Trigger>
            <AnimatePresence>
              {columnsOpen && (
                <DropdownMenu.Portal forceMount>
                  <DropdownMenu.Content align="end" sideOffset={6} asChild>
                    <MotionDropdown className={cn('z-50', 'w-48', 'rounded-2xl', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-card)]', 'p-2', 'shadow-xl')}>
                      {[
                        { id: 'status', label: 'Status' },
                        { id: 'email', label: 'Email' },
                        { id: 'phone', label: 'Phone' },
                        { id: 'college', label: 'College' },
                        { id: 'city', label: 'City' },
                        { id: 'registeredOn', label: 'Registered On' },
                      ].map((col) => {
                        const vis = columnVisibility[col.id] !== false;
                        return (
                          <DropdownMenu.CheckboxItem
                            key={col.id}
                            checked={vis}
                            onCheckedChange={(chk) =>
                              setColumnVisibility((prev) => ({ ...prev, [col.id]: Boolean(chk) }))
                            }
                            className={cn('flex', 'cursor-pointer', 'items-center', 'gap-2', 'rounded-lg', 'px-2.5', 'py-2', 'text-[13px]', 'outline-none', 'hover:bg-zinc-800/10')}
                          >
                            <Check
                              className={cn('h-3.5 w-3.5', vis ? 'opacity-100 text-zinc-800' : 'opacity-0')}
                            />
                            {col.label}
                          </DropdownMenu.CheckboxItem>
                        );
                      })}
                    </MotionDropdown>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              )}
            </AnimatePresence>
          </DropdownMenu.Root>
        </div>
      </MotionCard>

      {/* Sliding Bulk-Select Bar */}
      <AnimatePresence>
        {selectedCount > 0 && (
          <m.div
            variants={reduced ? REDUCED_FADE_VARIANTS : slideUp}
            initial="initial"
            animate="animate"
            exit="exit"
            className={cn('flex', 'flex-wrap', 'items-center', 'justify-between', 'gap-3', 'rounded-2xl', 'border', 'border-zinc-800/40', 'bg-zinc-800/10', 'px-4', 'py-3', 'text-sm')}
          >
            <span className={cn('font-bold', 'text-[var(--text-primary)]')}>
              {selectedCount} builder(s) selected
            </span>
            <div className={cn('flex', 'flex-wrap', 'items-center', 'gap-2')}>
              <GradientButton size="sm" onClick={handleBulkVerify}>
                Verify Selected
              </GradientButton>
              <GradientButton
                variant="outline"
                size="sm"
                onClick={() => toast.success(`Email composer prepared for ${selectedCount} builders`)}
              >
                <Mail className={cn('h-4', 'w-4')} />
                Send Email
              </GradientButton>
              <GradientButton variant="danger" size="sm" onClick={() => setDeleteConfirmOpen(true)}>
                <Trash2 className={cn('h-4', 'w-4')} />
                Delete
              </GradientButton>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <MotionItem>
        <DataTable
          data={paginated}
          columns={columns}
          loading={isLoading}
          density={density}
          enableRowSelection
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
          columnVisibility={columnVisibility}
          onColumnVisibilityChange={setColumnVisibility}
          onRowClick={setActiveRow}
          mobileCardRender={(r) => (
            <div className="space-y-1.5">
              <div className={cn('flex', 'items-center', 'justify-between')}>
                <span className={cn('font-heading', 'font-bold')}>{r.fullName}</span>
                <StatusChip
                  label={r.status}
                  tone={r.status === 'Verified' ? 'success' : r.status === 'Pending' ? 'warning' : 'danger'}
                />
              </div>
              <p className={cn('text-[13px]', 'text-[var(--text-muted)]')}>{r.email}</p>
              <p className={cn('text-[13px]', 'text-[var(--text-muted)]')}>
                {r.college} · {r.city}
              </p>
            </div>
          )}
          footer={
            <Pagination
              page={page}
              pageSize={pageSize}
              totalItems={filtered.length}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          }
        />
      </MotionItem>

      {/* Builder Detail Drawer */}
      <Drawer
        open={Boolean(activeRow)}
        onOpenChange={(o) => !o && setActiveRow(null)}
        title={activeRow?.fullName ?? ''}
        subtitle={activeRow ? `${activeRow.college} · ${activeRow.city}, ${activeRow.state}` : ''}
      >
        {activeRow && (
          <div className="space-y-5">
            <div className={cn('flex', 'items-center', 'justify-between', 'rounded-2xl', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-2)]/50', 'p-3.5')}>
              <div>
                <p className={cn('text-[12px]', 'text-[var(--text-muted)]')}>GitHub &amp; Email</p>
                <p className={cn('font-mono', 'text-xs', 'font-semibold', 'text-[var(--ink)]')}>
                  github.com/{activeRow.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                </p>
                <p className={cn('text-xs', 'text-[var(--text-secondary)]')}>{activeRow.email}</p>
              </div>
              <CopyButton value={activeRow.email} />
            </div>

            {activeRow.skills.length > 0 && (
              <div>
                <h3 className={cn('mb-2', 'text-[12px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-[var(--text-muted)]')}>
                  Skills
                </h3>
                <div className={cn('flex', 'flex-wrap', 'gap-1.5')}>
                  {activeRow.skills.map((sk) => (
                    <span
                      key={sk}
                      className={cn('rounded-full', 'border', 'border-black/10', 'bg-[var(--paper-2)]', 'px-2.5', 'py-0.5', 'text-[11.5px]', 'font-semibold', 'text-[var(--ink)]', 'dark:border-white/10')}
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className={cn('mb-2', 'text-[13px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-[var(--text-muted)]')}>
                Activity Timeline
              </h3>
              <div className="space-y-2">
                {activeRow.activityLog.map((act) => (
                  <div
                    key={act.id}
                    className={cn('rounded-xl', 'border', 'border-[var(--border-subtle)]', 'p-3', 'text-[13px]')}
                  >
                    <p className="font-semibold">{act.text}</p>
                    <p className="text-[var(--text-muted)]">{act.time}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className={cn('mb-2', 'text-[13px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-[var(--text-muted)]')}>
                Organizer Notes
              </h3>
              <div className={cn('mb-3', 'space-y-2')}>
                {activeRow.notes.length === 0 ? (
                  <p className={cn('text-[13px]', 'text-[var(--text-muted)]')}>No notes recorded yet.</p>
                ) : (
                  activeRow.notes.map((n, idx) => (
                    <p key={idx} className={cn('rounded-xl', 'bg-[var(--surface-2)]', 'p-3', 'text-[13px]')}>
                      {n}
                    </p>
                  ))
                )}
              </div>
              <form onSubmit={handleAddNote} className={cn('flex', 'gap-2')}>
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add an internal note..."
                  className={cn('h-11', 'flex-1', 'rounded-xl', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-2)]', 'px-3', 'text-sm')}
                />
                <GradientButton type="submit">Save</GradientButton>
              </form>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete selected builders?"
        description="Selected records will be removed from this cohort. A 5-second Undo option will appear."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={handleBulkDelete}
      />
    </MotionStack >
  );
};
