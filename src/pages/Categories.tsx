import { Reorder } from 'framer-motion';
import { Archive, ArchiveRestore, Plus, Tags, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Sheet } from '@/components/ui/Sheet';
import { useToast } from '@/components/ui/toast-context';
import { CategoryForm } from '@/components/categories/CategoryForm';
import { CategoryRow } from '@/components/categories/CategoryRow';
import { formatShortDate } from '@/lib/dates';
import { useStore, type CategoryInput } from '@/store';
import { ALL_WEEKDAYS, CATEGORY_PALETTE } from '@/store/defaults';
import { sortCategories, useToday } from '@/store/selectors';
import type { Category } from '@/types';

type Editing = { mode: 'new' } | { mode: 'edit'; category: Category } | null;

export default function CategoriesPage() {
  const today = useToday();
  const all = useStore((s) => s.categories);
  const weekStartsOn = useStore((s) => s.settings.weekStartsOn);
  const logs = useStore((s) => s.logs);
  const {
    addCategory,
    updateCategory,
    reorderCategories,
    archiveCategory,
    restoreCategory,
    deleteCategory,
  } = useStore.getState();
  const { toast } = useToast();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const active = sortCategories(all.filter((c) => !c.archived));
  const archived = sortCategories(all.filter((c) => c.archived));
  const [order, setOrder] = useState(active);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setOrder(active), [all]);

  const commitOrder = (list: Category[]) =>
    reorderCategories([...list, ...archived].map((c) => c.id));
  const move = (index: number, delta: -1 | 1) => {
    const next = [...order];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    setOrder(next);
    commitOrder(next);
  };

  const daysWithData = (id: string) =>
    Object.values(logs).filter((l) => (l.entries[id] ?? 0) > 0).length;
  const blank: CategoryInput = {
    name: '',
    color: CATEGORY_PALETTE[all.length % CATEGORY_PALETTE.length],
    icon: 'Target',
    dailyTargetMinutes: 60,
    activeWeekdays: ALL_WEEKDAYS,
  };

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Categories</h1>
          <p className="text-[13px] text-muted">
            Your focus areas, their daily targets and the days they count.
          </p>
        </div>
        <Button variant="primary" onClick={() => setEditing({ mode: 'new' })}>
          <Plus className="h-4 w-4" aria-hidden /> New category
        </Button>
      </div>

      <Card className="overflow-hidden">
        {order.length === 0 ? (
          <EmptyState
            icon={Tags}
            title="No focus areas yet"
            body="Add the areas you want to be disciplined about, like DSA, writing or the gym."
            action={
              <Button variant="primary" onClick={() => setEditing({ mode: 'new' })}>
                <Plus className="h-4 w-4" aria-hidden /> Add a category
              </Button>
            }
          />
        ) : (
          <Reorder.Group
            axis="y"
            values={order}
            onReorder={setOrder}
            className="divide-y divide-border"
            aria-label="Active categories"
          >
            {order.map((c, i) => (
              <CategoryRow
                key={c.id}
                category={c}
                index={i}
                count={order.length}
                weekStartsOn={weekStartsOn}
                onMove={(d) => move(i, d)}
                onEdit={() => setEditing({ mode: 'edit', category: c })}
                onDrop={() => commitOrder(order)}
              />
            ))}
          </Reorder.Group>
        )}
      </Card>

      {archived.length > 0 && (
        <Card>
          <CardHeader
            title="Archived"
            description="Archived areas stop counting from the day you archive them. Their history stays."
          />
          <ul className="mt-3 divide-y divide-border border-t border-border">
            {archived.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                <CategoryIcon icon={c.icon} color={c.color} className="opacity-60" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-muted">{c.name}</div>
                  <div className="text-xs text-subtle">
                    Archived {c.archivedAt ? formatShortDate(c.archivedAt) : ''}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    restoreCategory(c.id);
                    toast(`${c.name} restored`);
                  }}
                >
                  <ArchiveRestore className="h-3.5 w-3.5" aria-hidden /> Restore
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${c.name}`}
                  onClick={() => setDeleting(c)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Sheet
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.mode === 'edit' ? `Edit ${editing.category.name}` : 'New category'}
        description={
          editing?.mode === 'edit'
            ? 'Target changes apply from today forward.'
            : 'Add a focus area to track.'
        }
      >
        {editing && (
          <>
            <CategoryForm
              key={editing.mode === 'edit' ? editing.category.id : 'new'}
              initial={editing.mode === 'edit' ? editing.category : blank}
              takenNames={all
                .filter((c) => editing.mode !== 'edit' || c.id !== editing.category.id)
                .map((c) => c.name)}
              weekStartsOn={weekStartsOn}
              submitLabel={editing.mode === 'edit' ? 'Save changes' : 'Add category'}
              targetHint={
                editing.mode === 'edit'
                  ? 'Changing the target applies from today. Past days keep the target they had.'
                  : undefined
              }
              onCancel={() => setEditing(null)}
              onSubmit={(value) => {
                if (editing.mode === 'edit') {
                  updateCategory(editing.category.id, value, today);
                  toast('Category saved');
                } else {
                  addCategory(value, today);
                  toast(`${value.name} added`);
                }
                setEditing(null);
              }}
            />
            {editing.mode === 'edit' && (
              <div className="mt-8 space-y-3 border-t border-border pt-5">
                <h3 className="text-[13px] font-medium">Manage</h3>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      archiveCategory(editing.category.id, today);
                      toast(`${editing.category.name} archived`);
                      setEditing(null);
                    }}
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden /> Archive
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleting(editing.category)}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                  </Button>
                </div>
                <p className="text-xs text-muted">
                  Archive keeps history and removes it from logging. Delete erases it everywhere.
                </p>
              </div>
            )}
          </>
        )}
      </Sheet>

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.name ?? ''}?`}
        body={
          <>
            This permanently erases the category and all of its logged time
            {deleting ? ` (${daysWithData(deleting.id)} days with data)` : ''}. Past scores will
            change. Archive instead if you want to keep the history.
          </>
        }
        confirmLabel="Delete forever"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteCategory(deleting.id);
            toast(`${deleting.name} deleted`);
          }
          setDeleting(null);
          setEditing(null);
        }}
      />
    </div>
  );
}
