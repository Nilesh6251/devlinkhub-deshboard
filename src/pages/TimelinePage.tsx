import React, { useEffect, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as Switch from '@radix-ui/react-switch';
import {
  CheckCircle2,
  Eye,
  GripVertical,
  History,
  Lock,
  Plus,
  Redo2,
  RotateCcw,
  Send,
  Trash2,
  Undo2,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { StatusChip } from '@/components/ui/StatusChip';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { Drawer } from '@/components/ui/Drawer';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { TableSkeleton } from '@/components/ui/Skeletons';
import { MotionCard, MotionStack, MotionTabs } from '@/components/motion';
import { useTimelineQuery } from '@/hooks/useDashboardData';
import type { TimelineField, TimelineModule } from '@/types';
import { cn } from '@/lib/utils';

const TiptapEditor = React.lazy(() =>
  import('@/components/ui/TiptapEditor').then((m) => ({ default: m.TiptapEditor }))
);

type RightTab = 'module' | 'form' | 'eligibility' | 'communication' | 'settings';

interface HistoryEntry {
  snapshot: TimelineModule[];
  label: string;
  time: string;
}

const STORAGE_KEY = 'devlinkhub-timeline-modules-v1';
const COLLEGE_TYPE_OPTIONS = ['Engineering', 'Design', 'Open Track', 'Postgrad', 'Polytechnic'];
const LOCATION_OPTIONS = ['India', 'Global Remote', 'Bengaluru', 'Delhi NCR', 'Hyderabad'];
const TIMEZONE_OPTIONS = [
  'Asia/Kolkata (IST)',
  'UTC',
  'America/Los_Angeles (PST)',
  'Europe/London (GMT)',
];

const SortableModuleItem: React.FC<{
  mod: TimelineModule;
  active: boolean;
  index: number;
  onSelect: () => void;
}> = ({ mod, active, index, onSelect }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: mod.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex items-center gap-2 rounded-xl border p-2.5 transition',
        active
          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
          : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/50 hover:border-[var(--border-hover)]',
        isDragging && 'z-20 opacity-90 shadow-lg ring-2 ring-[var(--accent-primary)]/40'
      )}
    >
      <button
        type="button"
        aria-label={`Reorder ${mod.title}`}
        {...attributes}
        {...listeners}
        className="touch-none cursor-grab p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
            {index + 1}. {mod.title}
          </span>
          <StatusChip
            label={mod.status}
            tone={mod.status === 'Live' ? 'live' : mod.status === 'Completed' ? 'success' : 'neutral'}
          />
        </div>
        <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
          {mod.maskDateAsTBA ? 'Date TBA' : `${mod.startDate} → ${mod.endDate}`}
        </p>
      </button>
    </div>
  );
};

const SortableFieldCard: React.FC<{
  field: TimelineField;
  onToggleEnabled: () => void;
  onToggleRequired: () => void;
  onDelete?: () => void;
}> = ({ field, onToggleEnabled, onToggleRequired, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 px-3 py-2.5',
        isDragging && 'z-20 opacity-90 shadow-lg ring-2 ring-[var(--accent-primary)]/40'
      )}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label={`Drag ${field.label}`}
          {...attributes}
          {...listeners}
          className="touch-none cursor-grab text-[var(--text-muted)] hover:text-[var(--text-primary)] active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div>
          <p className="text-[13px] font-medium text-[var(--text-primary)]">{field.label}</p>
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {field.type}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label
          className={cn(
            'inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-secondary)]',
            field.enabled ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
          )}
        >
          <input
            type="checkbox"
            disabled={!field.enabled}
            checked={field.required}
            onChange={onToggleRequired}
            className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
          />
          Required
        </label>
        <Switch.Root
          checked={field.enabled}
          onCheckedChange={onToggleEnabled}
          aria-label={`Enable ${field.label}`}
          className="relative h-5 w-9 cursor-pointer rounded-full bg-[var(--border-strong)] transition-colors data-[state=checked]:bg-[var(--accent-primary)]"
        >
          <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-4" />
        </Switch.Root>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${field.label}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export const TimelinePage: React.FC = () => {
  const { data: queriedModules } = useTimelineQuery();
  const [modules, setModules] = useState<TimelineModule[]>([]);
  const [historyPast, setHistoryPast] = useState<HistoryEntry[]>([]);
  const [historyFuture, setHistoryFuture] = useState<HistoryEntry[]>([]);
  const [activeId, setActiveId] = useState('');
  const [activeTab, setActiveTab] = useState<RightTab>('module');
  const [saveState, setSaveState] = useState<'Saved just now' | 'Saving...'>('Saved just now');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (modules.length > 0) return;
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as TimelineModule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setModules(parsed);
          setActiveId(parsed[0].id);
          return;
        }
      }
    } catch {
      // Ignore corrupt cache and use seed query
    }
    if (queriedModules && queriedModules.length > 0) {
      setModules(queriedModules);
      setActiveId(queriedModules[0].id);
    }
  }, [queriedModules, modules.length]);

  useEffect(() => {
    if (modules.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
      } catch {
        // Ignore quota errors
      }
    }
  }, [modules]);

  const [previewTimelineOpen, setPreviewTimelineOpen] = useState(false);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [addModuleOpen, setAddModuleOpen] = useState(false);
  const [newModTitle, setNewModTitle] = useState('');
  const [customFieldLabel, setCustomFieldLabel] = useState('');
  const [customFieldType, setCustomFieldType] = useState<TimelineField['type']>('text');
  const [previewValues, setPreviewValues] = useState<Record<string, string>>({});
  const [previewErrors, setPreviewErrors] = useState<Record<string, string>>({});

  const activeModule = modules.find((m) => m.id === activeId) || modules[0];

  const commitChange = (next: TimelineModule[], label = 'Updated timeline') => {
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setHistoryPast((p) => [...p.slice(-15), { snapshot: modules, label, time: stamp }]);
    setHistoryFuture([]);
    setModules(next);
    setSaveState('Saving...');
  };

  useEffect(() => {
    if (saveState !== 'Saving...') return;
    const t = setTimeout(() => setSaveState('Saved just now'), 350);
    return () => clearTimeout(t);
  }, [saveState]);

  const updateActive = (patch: Partial<TimelineModule>, label = 'Edited module') => {
    commitChange(
      modules.map((m) => (m.id === activeModule.id ? { ...m, ...patch } : m)),
      label
    );
  };

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const prev = historyPast[historyPast.length - 1];
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setHistoryFuture((f) => [{ snapshot: modules, label: prev.label, time: stamp }, ...f]);
    setHistoryPast((p) => p.slice(0, -1));
    setModules(prev.snapshot);
    toast.info(`Undid: ${prev.label}`);
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setHistoryPast((p) => [...p, { snapshot: modules, label: next.label, time: stamp }]);
    setHistoryFuture((f) => f.slice(1));
    setModules(next.snapshot);
    toast.info(`Redid: ${next.label}`);
  };

  const handleModuleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = modules.findIndex((m) => m.id === active.id);
    const newIndex = modules.findIndex((m) => m.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    commitChange(arrayMove(modules, oldIndex, newIndex), 'Reordered phases');
    toast.success('Updated phase order');
  };

  const handleFieldDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = activeModule.fields.findIndex((f) => f.id === active.id);
    const newIndex = activeModule.fields.findIndex((f) => f.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    updateActive(
      { fields: arrayMove(activeModule.fields, oldIndex, newIndex) },
      'Reordered form fields'
    );
  };

  const addCustomField = () => {
    if (!customFieldLabel.trim()) {
      toast.error('Enter a custom field label first');
      return;
    }
    const created: TimelineField = {
      id: `fld-c-${Date.now()}`,
      label: customFieldLabel.trim(),
      type: customFieldType,
      enabled: true,
      required: false,
      custom: true,
    };
    updateActive({ fields: [...activeModule.fields, created] }, `Added field "${created.label}"`);
    setCustomFieldLabel('');
    toast.success(`Added custom field "${created.label}"`);
  };

  const handleTestPreviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const f of activeModule.fields.filter((fld) => fld.enabled)) {
      const val = (previewValues[f.id] || '').trim();
      if (f.required && !val) {
        errs[f.id] = `${f.label} is required`;
      } else if (f.type === 'url' && val && !/^https?:\/\/\S+/i.test(val)) {
        errs[f.id] = 'Enter a valid URL starting with https:// or http://';
      }
    }
    setPreviewErrors(errs);
    const errKeys = Object.keys(errs);
    if (errKeys.length > 0) {
      toast.error(errs[errKeys[0]]);
      return;
    }
    toast.success(`Form preview validated for "${activeModule.title}"`);
  };

  const handleResetDefaults = () => {
    if (!queriedModules || queriedModules.length === 0) return;
    localStorage.removeItem(STORAGE_KEY);
    commitChange(queriedModules, 'Reset to defaults');
    setActiveId(queriedModules[0].id);
    toast.success('Restored default roadmap');
  };

  if (!activeModule) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Event Roadmap"
          subtitle="Drag-and-drop round builder, dynamic form fields, eligibility rules, and instant autosave."
        />
        <TableSkeleton rows={5} />
      </div>
    );
  }

  const mandatoryFields = activeModule.fields.filter((f) => f.locked);
  const optionalFields = activeModule.fields.filter((f) => !f.locked);

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Event Roadmap"
        subtitle="Configure event phases, submission forms, eligibility rules, and phase reminders with live autosave."
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {saveState}
          </span>
        }
        secondaryActions={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyPast.length === 0}
              aria-label="Undo edit"
              title="Undo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:bg-[var(--surface-2)] disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyFuture.length === 0}
              aria-label="Redo edit"
              title="Redo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:bg-[var(--surface-2)] disabled:opacity-40"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <GradientButton variant="outline" size="sm" onClick={() => setVersionHistoryOpen(true)}>
              <History className="h-3.5 w-3.5" />
              History
            </GradientButton>
            <GradientButton variant="outline" size="sm" onClick={() => setPreviewTimelineOpen(true)}>
              <Eye className="h-3.5 w-3.5" />
              Preview Timeline
            </GradientButton>
          </div>
        }
        action={
          <GradientButton size="sm" onClick={() => setAddModuleOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add Phase
          </GradientButton>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Vertical Drag-to-Reorder Stepper */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <MotionCard interactive={false} className="data-card p-3.5">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Modules (drag to reorder)
            </p>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleModuleDragEnd}
            >
              <SortableContext
                items={modules.map((m) => m.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {modules.map((mod, idx) => (
                    <SortableModuleItem
                      key={mod.id}
                      mod={mod}
                      index={idx}
                      active={mod.id === activeModule.id}
                      onSelect={() => setActiveId(mod.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </MotionCard>
        </aside>

        {/* Right Tabs */}
        <section className="lg:col-span-8 xl:col-span-9">
          <MotionCard interactive={false} className="data-card p-4 sm:p-5">
            <MotionTabs<RightTab>
              layoutId="timeline-tab-pill"
              value={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'module', label: 'Module Setup' },
                { id: 'form', label: 'Form Setup' },
                { id: 'eligibility', label: 'Eligibility' },
                { id: 'communication', label: 'Communication' },
                { id: 'settings', label: 'Settings' },
              ].map((tab) => ({ value: tab.id as RightTab, label: tab.label }))}
            >
              {activeTab === 'module' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <div className="mb-1.5 flex justify-between text-[12.5px] font-medium">
                        <span className="text-[var(--text-primary)]">Module Title</span>
                        <span className="tabular-nums text-[var(--text-muted)]">
                          {activeModule.title.length}/60
                        </span>
                      </div>
                      <div className="relative">
                        <Input
                          maxLength={60}
                          disabled={activeModule.lockedTitle}
                          value={activeModule.title}
                          onChange={(e) => updateActive({ title: e.target.value }, 'Renamed phase')}
                          className="h-9 pr-9"
                        />
                        {activeModule.lockedTitle && (
                          <Lock className="absolute right-3 top-2.5 h-4 w-4 text-amber-600 dark:text-amber-400" />
                        )}
                      </div>
                      {activeModule.lockedTitle && (
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                          Registration title locks automatically once builder signups open.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                        Schedule &amp; Timezone ({activeModule.timezone})
                      </label>
                      <DateRangePicker
                        startDate={activeModule.startDate}
                        endDate={activeModule.endDate}
                        onChange={(s, e) => updateActive({ startDate: s, endDate: e }, 'Updated dates')}
                        className="w-full justify-between"
                      />
                      <div className="mt-2.5 flex items-center gap-2">
                        <Switch.Root
                          checked={activeModule.maskDateAsTBA}
                          onCheckedChange={(checked) =>
                            updateActive({ maskDateAsTBA: checked }, 'Toggled TBA mask')
                          }
                          aria-label="Mask date as TBA"
                          className="relative h-5 w-9 cursor-pointer rounded-full bg-[var(--border-strong)] transition-colors data-[state=checked]:bg-[var(--accent-primary)]"
                        >
                          <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-4" />
                        </Switch.Root>
                        <span className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                          Mask date as TBA
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between text-[12.5px] font-medium">
                      <span className="text-[var(--text-primary)]">Module Description</span>
                      <span className="tabular-nums text-[var(--text-muted)]">
                        {activeModule.descriptionHtml.replace(/<[^>]+>/g, '').length} chars
                      </span>
                    </div>
                    <React.Suspense
                      fallback={<div className="h-40 animate-pulse rounded-xl bg-[var(--surface-2)]" />}
                    >
                      <TiptapEditor
                        key={activeModule.id}
                        value={activeModule.descriptionHtml}
                        onChange={(html) => updateActive({ descriptionHtml: html }, 'Edited description')}
                      />
                    </React.Suspense>
                  </div>
                </div>
              )}

              {activeTab === 'form' && (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                  <div className="space-y-4 xl:col-span-7">
                    <div>
                      <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                        Mandatory Fields (Locked)
                      </h3>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {mandatoryFields.map((f) => (
                          <div
                            key={f.id}
                            className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 px-3 py-2 text-[12.5px] font-medium text-[var(--text-primary)]"
                          >
                            <span className="flex items-center gap-1.5">
                              <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                              {f.label}
                            </span>
                            <StatusChip label="Required" tone="success" />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-2 text-[13px] font-semibold text-[var(--text-primary)]">
                        Optional &amp; Custom Fields (Drag to reorder)
                      </h3>
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleFieldDragEnd}
                      >
                        <SortableContext
                          items={optionalFields.map((f) => f.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          <div className="space-y-2">
                            {optionalFields.map((f) => (
                              <SortableFieldCard
                                key={f.id}
                                field={f}
                                onToggleEnabled={() =>
                                  updateActive(
                                    {
                                      fields: activeModule.fields.map((item) =>
                                        item.id === f.id
                                          ? {
                                              ...item,
                                              enabled: !item.enabled,
                                              required: item.enabled ? false : item.required,
                                            }
                                          : item
                                      ),
                                    },
                                    `Toggled ${f.label}`
                                  )
                                }
                                onToggleRequired={() =>
                                  updateActive(
                                    {
                                      fields: activeModule.fields.map((item) =>
                                        item.id === f.id
                                          ? { ...item, required: !item.required }
                                          : item
                                      ),
                                    },
                                    `Updated required on ${f.label}`
                                  )
                                }
                                onDelete={
                                  f.custom
                                    ? () => {
                                        updateActive(
                                          {
                                            fields: activeModule.fields.filter(
                                              (item) => item.id !== f.id
                                            ),
                                          },
                                          `Deleted field "${f.label}"`
                                        );
                                        toast.success(`Removed "${f.label}"`);
                                      }
                                    : undefined
                                }
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Input
                          value={customFieldLabel}
                          onChange={(e) => setCustomFieldLabel(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addCustomField();
                            }
                          }}
                          placeholder="Add custom field label..."
                          className="h-9 min-w-0 flex-1"
                        />
                        <Select
                          value={customFieldType}
                          onChange={(e) => setCustomFieldType(e.target.value as TimelineField['type'])}
                          aria-label="Custom field type"
                          className="h-9 w-auto"
                        >
                          <option value="text">Text</option>
                          <option value="url">Link</option>
                          <option value="select">Dropdown</option>
                          <option value="file">File</option>
                        </Select>
                        <GradientButton type="button" size="sm" onClick={addCustomField}>
                          <Plus className="h-3.5 w-3.5" />
                          Add
                        </GradientButton>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Live Preview Form Panel */}
                  <form
                    noValidate
                    onSubmit={handleTestPreviewSubmit}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-4 xl:col-span-5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                        Live Form Preview
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewValues({});
                          setPreviewErrors({});
                        }}
                        className="text-[11.5px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
                      >
                        Reset preview
                      </button>
                    </div>
                    <div className="space-y-3">
                      {activeModule.fields
                        .filter((f) => f.enabled)
                        .map((f) => (
                          <div key={f.id}>
                            <label className="mb-1 block text-[12px] font-medium text-[var(--text-primary)]">
                              {f.label}{' '}
                              {f.required && (
                                <span className="text-[var(--danger)]">*</span>
                              )}
                            </label>
                            {f.type === 'select' ? (
                              <Select
                                value={previewValues[f.id] ?? ''}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setPreviewValues((p) => ({ ...p, [f.id]: v }));
                                  setPreviewErrors((er) => ({ ...er, [f.id]: '' }));
                                }}
                                className="h-9"
                              >
                                <option value="">Select {f.label}...</option>
                                <option value="option-1">Option 1</option>
                                <option value="option-2">Option 2</option>
                              </Select>
                            ) : (
                              <Input
                                type={f.type === 'url' ? 'url' : f.type === 'file' ? 'file' : 'text'}
                                value={f.type === 'file' ? undefined : (previewValues[f.id] ?? '')}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setPreviewValues((p) => ({ ...p, [f.id]: v }));
                                  setPreviewErrors((er) => ({ ...er, [f.id]: '' }));
                                }}
                                placeholder={`Enter ${f.label.toLowerCase()}...`}
                                className="h-9 file:mr-2 file:rounded-md file:border-0 file:bg-[var(--surface-2)] file:px-2 file:py-1 file:text-[11px] file:font-medium"
                              />
                            )}
                            {previewErrors[f.id] && (
                              <p className="mt-1 text-[11.5px] font-medium text-[var(--danger)]">
                                {previewErrors[f.id]}
                              </p>
                            )}
                          </div>
                        ))}
                    </div>
                    <GradientButton type="submit" size="sm" variant="outline" className="mt-4 w-full">
                      Test Form Validation
                    </GradientButton>
                  </form>
                </div>
              )}

              {activeTab === 'eligibility' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-4 text-[13px]">
                    <p className="font-semibold text-[var(--text-primary)]">Eligibility Summary</p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      Open to builders aged {activeModule.eligibility.minAge}–
                      {activeModule.eligibility.maxAge} across{' '}
                      {activeModule.eligibility.collegeTypes.join(', ') || 'All tracks'} (
                      {activeModule.eligibility.locations.join(', ') || 'Anywhere'}), team size{' '}
                      {activeModule.eligibility.minTeamSize}–{activeModule.eligibility.maxTeamSize}.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-primary)]">
                        Min Age
                      </label>
                      <Input
                        type="number"
                        min={13}
                        max={activeModule.eligibility.maxAge}
                        value={activeModule.eligibility.minAge}
                        onChange={(e) =>
                          updateActive(
                            {
                              eligibility: {
                                ...activeModule.eligibility,
                                minAge: Math.max(13, Number(e.target.value) || 13),
                              },
                            },
                            'Updated min age'
                          )
                        }
                        className="h-9"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-primary)]">
                        Max Age
                      </label>
                      <Input
                        type="number"
                        min={activeModule.eligibility.minAge}
                        max={99}
                        value={activeModule.eligibility.maxAge}
                        onChange={(e) =>
                          updateActive(
                            {
                              eligibility: {
                                ...activeModule.eligibility,
                                maxAge: Math.max(
                                  activeModule.eligibility.minAge,
                                  Number(e.target.value) || 18
                                ),
                              },
                            },
                            'Updated max age'
                          )
                        }
                        className="h-9"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-primary)]">
                        Min Team Size
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={activeModule.eligibility.maxTeamSize}
                        value={activeModule.eligibility.minTeamSize}
                        onChange={(e) =>
                          updateActive(
                            {
                              eligibility: {
                                ...activeModule.eligibility,
                                minTeamSize: Math.max(1, Number(e.target.value) || 1),
                              },
                            },
                            'Updated min team size'
                          )
                        }
                        className="h-9"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-primary)]">
                        Max Team Size
                      </label>
                      <Input
                        type="number"
                        min={activeModule.eligibility.minTeamSize}
                        max={10}
                        value={activeModule.eligibility.maxTeamSize}
                        onChange={(e) =>
                          updateActive(
                            {
                              eligibility: {
                                ...activeModule.eligibility,
                                maxTeamSize: Math.max(
                                  activeModule.eligibility.minTeamSize,
                                  Number(e.target.value) || 1
                                ),
                              },
                            },
                            'Updated max team size'
                          )
                        }
                        className="h-9"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-[12px] font-medium text-[var(--text-primary)]">
                      Eligible Tracks
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {COLLEGE_TYPE_OPTIONS.map((ct) => {
                        const selected = activeModule.eligibility.collegeTypes.includes(ct);
                        return (
                          <button
                            key={ct}
                            type="button"
                            onClick={() => {
                              const next = selected
                                ? activeModule.eligibility.collegeTypes.filter((x) => x !== ct)
                                : [...activeModule.eligibility.collegeTypes, ct];
                              updateActive(
                                { eligibility: { ...activeModule.eligibility, collegeTypes: next } },
                                'Updated eligible tracks'
                              );
                            }}
                            className={cn(
                              'rounded-full px-3 py-1 text-[12px] font-medium transition',
                              selected
                                ? 'bg-[var(--accent-primary)] text-white'
                                : 'border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            {ct}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-[12px] font-medium text-[var(--text-primary)]">
                      Allowed Regions
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {LOCATION_OPTIONS.map((loc) => {
                        const selected = activeModule.eligibility.locations.includes(loc);
                        return (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => {
                              const next = selected
                                ? activeModule.eligibility.locations.filter((x) => x !== loc)
                                : [...activeModule.eligibility.locations, loc];
                              updateActive(
                                { eligibility: { ...activeModule.eligibility, locations: next } },
                                'Updated allowed regions'
                              );
                            }}
                            className={cn(
                              'rounded-full px-3 py-1 text-[12px] font-medium transition',
                              selected
                                ? 'bg-[var(--accent-primary)] text-white'
                                : 'border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            {loc}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'communication' && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                      Confirmation Subject
                    </label>
                    <Input
                      value={activeModule.communication.confirmationSubject}
                      onChange={(e) =>
                        updateActive(
                          {
                            communication: {
                              ...activeModule.communication,
                              confirmationSubject: e.target.value,
                            },
                          },
                          'Edited confirmation subject'
                        )
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                      Reminder Subject
                    </label>
                    <Input
                      value={activeModule.communication.reminderSubject}
                      onChange={(e) =>
                        updateActive(
                          {
                            communication: {
                              ...activeModule.communication,
                              reminderSubject: e.target.value,
                            },
                          },
                          'Edited reminder subject'
                        )
                      }
                      className="h-9"
                    />
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                        Send Deadline Reminder (hours before)
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={168}
                        value={activeModule.communication.deadlineHoursBefore}
                        onChange={(e) =>
                          updateActive(
                            {
                              communication: {
                                ...activeModule.communication,
                                deadlineHoursBefore: Math.max(1, Number(e.target.value) || 24),
                              },
                            },
                            'Updated reminder schedule'
                          )
                        }
                        className="h-9 w-40"
                      />
                    </div>
                    <GradientButton
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast.success(
                          `Dispatched test email: "${activeModule.communication.reminderSubject}"`
                        )
                      }
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Test Reminder
                    </GradientButton>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                        Module Status
                      </label>
                      <Select
                        value={activeModule.status}
                        onChange={(e) =>
                          updateActive(
                            { status: e.target.value as TimelineModule['status'] },
                            `Changed status to ${e.target.value}`
                          )
                        }
                        className="h-9"
                      >
                        <option value="Not started">Not started</option>
                        <option value="Live">Live</option>
                        <option value="Completed">Completed</option>
                      </Select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                        Phase Timezone
                      </label>
                      <Select
                        value={activeModule.timezone}
                        onChange={(e) =>
                          updateActive({ timezone: e.target.value }, 'Updated timezone')
                        }
                        className="h-9"
                      >
                        {TIMEZONE_OPTIONS.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                    <GradientButton
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleResetDefaults}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset All Phases to Defaults
                    </GradientButton>
                    {!activeModule.lockedTitle && modules.length > 1 && (
                      <GradientButton
                        type="button"
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          const removed = activeModule.title;
                          const remaining = modules.filter((m) => m.id !== activeModule.id);
                          commitChange(remaining, `Deleted phase "${removed}"`);
                          setActiveId(remaining[0].id);
                          toast.success(`Deleted "${removed}"`);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete This Phase
                      </GradientButton>
                    )}
                  </div>
                </div>
              )}
            </MotionTabs>
          </MotionCard>
        </section>
      </div>

      {/* Live Timeline Preview Drawer */}
      <Drawer
        open={previewTimelineOpen}
        onOpenChange={setPreviewTimelineOpen}
        title="Live Timeline Preview"
        subtitle="Updates automatically as you edit module titles, dates, and statuses"
      >
        <div className="space-y-2.5">
          {modules.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setActiveId(m.id);
                setPreviewTimelineOpen(false);
              }}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 text-left transition hover:bg-[var(--surface-hover)]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Stage {idx + 1}: {m.title}
                </p>
                <StatusChip
                  label={m.status}
                  tone={m.status === 'Live' ? 'live' : m.status === 'Completed' ? 'success' : 'neutral'}
                />
              </div>
              <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                {m.maskDateAsTBA ? 'Date TBA' : `${m.startDate} to ${m.endDate}`} · {m.timezone}
              </p>
            </button>
          ))}
        </div>
      </Drawer>

      {/* Version History Drawer */}
      <Drawer
        open={versionHistoryOpen}
        onOpenChange={setVersionHistoryOpen}
        title="Timeline Version History"
        subtitle="Recent autosaved snapshots"
      >
        <div className="space-y-2.5 text-[13px]">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-3.5">
            <p className="font-semibold text-[var(--text-primary)]">Current Version ({saveState})</p>
            <p className="text-[12px] text-[var(--text-muted)]">{modules.length} configured phases</p>
          </div>
          {historyPast.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-[var(--text-muted)]">
              Nothing recorded yet. Edit any phase to create snapshots here.
            </p>
          ) : (
            [...historyPast].reverse().map((entry, revIdx) => {
              const actualIdx = historyPast.length - 1 - revIdx;
              return (
                <div
                  key={`${entry.time}-${actualIdx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3"
                >
                  <div>
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">
                      {entry.label}
                    </p>
                    <p className="text-[11.5px] text-[var(--text-muted)]">Saved at {entry.time}</p>
                  </div>
                  <GradientButton
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setModules(entry.snapshot);
                      setHistoryPast((p) => p.slice(0, actualIdx));
                      setVersionHistoryOpen(false);
                      toast.success(`Restored snapshot: ${entry.label}`);
                    }}
                  >
                    Restore
                  </GradientButton>
                </div>
              );
            })
          )}
        </div>
      </Drawer>

      {/* Add Module Modal */}
      <Modal
        open={addModuleOpen}
        onOpenChange={setAddModuleOpen}
        title="Add Timeline Phase"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newModTitle.trim()) return;
            const created: TimelineModule = {
              ...activeModule,
              id: `mod-${Date.now()}`,
              title: newModTitle.trim(),
              lockedTitle: false,
              status: 'Not started',
            };
            commitChange([...modules, created], `Added phase "${created.title}"`);
            setActiveId(created.id);
            setNewModTitle('');
            setAddModuleOpen(false);
            toast.success(`Added "${created.title}"`);
          }}
          className="space-y-4"
        >
          <Input
            required
            value={newModTitle}
            onChange={(e) => setNewModTitle(e.target.value)}
            placeholder="e.g., Mentor Office Hours"
          />
          <div className="flex justify-end gap-2">
            <GradientButton
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setAddModuleOpen(false)}
            >
              Cancel
            </GradientButton>
            <GradientButton size="sm" type="submit">
              Add Phase
            </GradientButton>
          </div>
        </form>
      </Modal>
    </MotionStack>
  );
};
