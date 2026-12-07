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
import { Input } from '@/components/ui/Input';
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
            className="flex h-4 w-4 items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--surface-card)] transition data-[state=checked]:border-[var(--accent-primary)] data-[state=checked]:bg-[var(--accent-primary)]"
          >
            <Checkbox.Indicator>
              <Check className="h-3 w-3 text-white" />
            </Checkbox.Indicator>
          </Checkbox.Root>
        ),
        cell: ({ row }) => (
          <div onClick={(e) => e.stopPropagation()}>
            <Checkbox.Root
              checked={row.getIsSelected()}
              onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
              aria-label={`Select ${row.original.fullName}`}
              className="flex h-4 w-4 items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--surface-card)] transition data-[state=checked]:border-[var(--accent-primary)] data-[state=checked]:bg-[var(--accent-primary)]"
            >
              <Checkbox.Indicator>
                <Check className="h-3 w-3 text-white" />
              </Checkbox.Indicator>
            </Checkbox.Root>
          </div>
        ),
      },
      {
        accessorKey: 'fullName',
        header: 'Builder',
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={row.original.fullName} size="sm" />
            <div>
              <p className="font-medium text-[var(--text-primary)]">{row.original.fullName}</p>
              <p className="font-mono text-[11.5px] text-[var(--text-muted)]">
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
            <span className="inline-flex items-center gap-1.5">
              <Icon
                className={cn(
                  'h-3.5 w-3.5',
                  st === 'Verified'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : st === 'Pending'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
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
          <div className="flex items-center gap-1">
            <TooltipText text={row.original.email} className="max-w-[190px]" />
            <CopyButton value={row.original.email} label="Copy email" />
          </div>
        ),
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ row }) => (
          <span className="tabular-nums text-[var(--text-secondary)]">{row.original.phone}</span>
        ),
      },
      {
        accessorKey: 'college',
        header: 'College',
        cell: ({ row }) => <TooltipText text={row.original.college} className="max-w-[200px]" />,
      },
      { accessorKey: 'city', header: 'City' },
      {
        accessorKey: 'registeredOn',
        header: 'Registered On',
        cell: ({ row }) => (
          <span className="tabular-nums text-[var(--text-secondary)]">
            {row.original.registeredOn}
          </span>
        ),
      },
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
        subtitle="Master builder registry with saved filter views, density modes, and CSV/Excel exports."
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
            <FileSpreadsheet className="h-3.5 w-3.5" />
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
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </GradientButton>
        }
      />

      {/* Toolbar */}
      <MotionCard
        interactive={false}
        className="data-card flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search name, email, college, city..."
            className="w-full sm:w-72"
          />

          <div className="flex flex-wrap gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] p-1">
            {(['All', 'Verified Only', 'Pending Review'] as SavedView[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setSavedView(v);
                  setPage(1);
                }}
                className={cn(
                  'min-h-[28px] rounded-md px-3 text-[12px] font-medium transition',
                  savedView === v
                    ? 'bg-[var(--surface-card)] font-semibold text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GradientButton
            variant="outline"
            size="sm"
            onClick={() =>
              setDensity((d) => (d === 'comfortable' ? 'compact' : 'comfortable'))
            }
          >
            <Rows3 className="h-3.5 w-3.5" />
            Density: {density === 'comfortable' ? 'Comfortable' : 'Compact'}
          </GradientButton>

          <DropdownMenu.Root open={columnsOpen} onOpenChange={setColumnsOpen}>
            <DropdownMenu.Trigger asChild>
              <GradientButton variant="outline" size="sm">
                <Columns3 className="h-3.5 w-3.5" />
                Columns
              </GradientButton>
            </DropdownMenu.Trigger>
            <AnimatePresence>
              {columnsOpen && (
                <DropdownMenu.Portal forceMount>
                  <DropdownMenu.Content align="end" sideOffset={6} asChild>
                    <MotionDropdown className="z-50 w-48 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-xl">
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
                            className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-[var(--text-primary)] outline-none hover:bg-[var(--surface-2)]"
                          >
                            <Check
                              className={cn(
                                'h-3.5 w-3.5 text-[var(--accent-primary)]',
                                vis ? 'opacity-100' : 'opacity-0'
                              )}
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

      {/* Bulk-Select Bar */}
      <AnimatePresence>
        {selectedCount > 0 && (
          <m.div
            variants={reduced ? REDUCED_FADE_VARIANTS : slideUp}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-500/25 bg-[var(--accent-soft)] px-4 py-3 text-[13px]"
          >
            <span className="font-semibold text-[var(--text-primary)]">
              {selectedCount} builder(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <GradientButton size="sm" onClick={handleBulkVerify}>
                Verify Selected
              </GradientButton>
              <GradientButton
                variant="outline"
                size="sm"
                onClick={() => toast.success(`Email composer prepared for ${selectedCount} builders`)}
              >
                <Mail className="h-3.5 w-3.5" />
                Send Email
              </GradientButton>
              <GradientButton variant="danger" size="sm" onClick={() => setDeleteConfirmOpen(true)}>
                <Trash2 className="h-3.5 w-3.5" />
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
          emptyTitle="No matching builders"
          emptyDescription="Adjust your search query or filter view to find registered builders."
          mobileCardRender={(r) => (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{r.fullName}</span>
                <StatusChip
                  label={r.status}
                  tone={
                    r.status === 'Verified'
                      ? 'success'
                      : r.status === 'Pending'
                        ? 'warning'
                        : 'danger'
                  }
                />
              </div>
              <p className="text-[12.5px] text-[var(--text-secondary)]">{r.email}</p>
              <p className="text-[12px] text-[var(--text-muted)]">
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
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-3.5">
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium text-[var(--text-muted)]">
                  GitHub &amp; Contact
                </p>
                <p className="mt-0.5 truncate font-mono text-[12.5px] font-medium text-[var(--text-primary)]">
                  github.com/{activeRow.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                </p>
                <p className="truncate text-[12.5px] text-[var(--text-secondary)]">
                  {activeRow.email}
                </p>
              </div>
              <CopyButton value={activeRow.email} />
            </div>

            {activeRow.skills.length > 0 && (
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {activeRow.skills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-primary)]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Activity Timeline
              </h3>
              <div className="space-y-2">
                {activeRow.activityLog.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 text-[12.5px]"
                  >
                    <p className="font-medium text-[var(--text-primary)]">{act.text}</p>
                    <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">{act.time}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Organizer Notes
              </h3>
              <div className="mb-3 space-y-2">
                {activeRow.notes.length === 0 ? (
                  <p className="text-[12.5px] text-[var(--text-muted)]">
                    Nothing logged yet. Add a private organizer note below.
                  </p>
                ) : (
                  activeRow.notes.map((n, idx) => (
                    <p
                      key={idx}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/70 p-3 text-[12.5px] text-[var(--text-primary)]"
                    >
                      {n}
                    </p>
                  ))
                )}
              </div>
              <form onSubmit={handleAddNote} className="flex gap-2">
                <Input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add an internal note..."
                  className="flex-1"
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
        title="Remove selected builders?"
        description="Selected records will be removed from this cohort view. You'll have 5 seconds to undo."
        confirmLabel="Remove"
        tone="danger"
        onConfirm={handleBulkDelete}
      />
    </MotionStack>
  );
};
