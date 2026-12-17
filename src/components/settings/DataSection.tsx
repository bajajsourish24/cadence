import { Database, FileDown, FileJson, FlaskConical, RotateCcw, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { useToast } from '@/components/ui/toast-context';
import {
  buildBackup,
  buildCsv,
  downloadText,
  MAX_BACKUP_BYTES,
  parseBackup,
  type Backup,
} from '@/lib/export';
import { formatShortDate } from '@/lib/dates';
import { formatMinutes } from '@/lib/format';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { Row, Section } from './Section';

export function DataSection() {
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);
  const settings = useStore((s) => s.settings);
  const demo = useStore((s) => s.demoBackup !== null);
  const { replaceAll, resetAll, loadDemo, clearDemo } = useStore.getState();
  const { toast } = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Backup | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDemo, setConfirmDemo] = useState(false);

  const stamp = ctx.today;
  const hasData = Object.keys(logs).length > 0;

  const onFile = async (f: File | undefined) => {
    setImportError(null);
    if (!f) return;
    if (f.size > MAX_BACKUP_BYTES) {
      setImportError('This backup is too large (over 5 MB).');
      if (file.current) file.current.value = '';
      return;
    }
    const result = parseBackup(await f.text());
    if (result.ok) setPreview(result.data);
    else setImportError(result.error);
    if (file.current) file.current.value = '';
  };

  const previewStats = preview
    ? {
        days: Object.keys(preview.logs).length,
        minutes: Object.values(preview.logs).reduce(
          (s, l) => s + Object.values(l.entries).reduce((a, b) => a + b, 0),
          0,
        ),
        range: Object.keys(preview.logs).sort(),
      }
    : null;

  return (
    <Section
      title="Data"
      description="Everything lives in this browser's local storage. Back it up regularly."
    >
      <Row label="Export backup" hint="Full JSON backup of categories, logs and settings.">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            downloadText(
              JSON.stringify(buildBackup(categories, logs, settings), null, 2),
              `cadence-backup-${stamp}.json`,
              'application/json',
            );
            toast('Backup downloaded');
          }}
        >
          <FileJson className="h-3.5 w-3.5" aria-hidden /> Export JSON
        </Button>
      </Row>
      <Row
        label="Import backup"
        hint="Validated before anything changes. You'll see a preview first."
      >
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Choose backup file"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <Button size="sm" variant="outline" onClick={() => file.current?.click()}>
            <Upload className="h-3.5 w-3.5" aria-hidden /> Import JSON
          </Button>
          {importError && (
            <p role="alert" className="max-w-xs text-xs text-danger">
              {importError}
            </p>
          )}
        </div>
      </Row>
      <Row label="Export CSV" hint="One row per date × category, for spreadsheets.">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            downloadText(buildCsv(categories, logs, ctx), `cadence-${stamp}.csv`, 'text/csv');
            toast('CSV downloaded');
          }}
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden /> Export CSV
        </Button>
      </Row>
      <div className="border-t border-border" />
      <Row
        label="Demo data"
        hint={
          demo
            ? 'Demo data is loaded. Clearing it restores your own data.'
            : 'A realistic 60-day sample to explore every screen.'
        }
      >
        {demo ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              clearDemo();
              toast('Demo data cleared');
            }}
          >
            <Database className="h-3.5 w-3.5" aria-hidden /> Clear demo data
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              hasData ? setConfirmDemo(true) : (loadDemo(ctx.today), toast('Demo data loaded'))
            }
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden /> Load demo data
          </Button>
        )}
      </Row>
      <Row
        label="Reset everything"
        hint="Deletes all categories, logs and settings in this browser."
      >
        <Button size="sm" variant="danger" onClick={() => setConfirmReset(true)}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset all data
        </Button>
      </Row>

      <ConfirmDialog
        open={preview !== null}
        title="Replace your data with this backup?"
        tone="primary"
        body="Your current categories, logs and settings will be replaced. Export a backup first if you want to keep them."
        confirmLabel="Replace data"
        onCancel={() => setPreview(null)}
        onConfirm={() => {
          if (preview) replaceAll(preview);
          setPreview(null);
          toast('Backup imported');
        }}
      >
        {preview && previewStats && (
          <dl className="num mt-4 grid grid-cols-2 gap-3 rounded-input border border-border bg-bg/50 p-3 text-xs">
            <div>
              <dt className="font-sans text-muted">Categories</dt>
              <dd>{preview.categories.map((c) => c.name).join(', ') || '—'}</dd>
            </div>
            <div>
              <dt className="font-sans text-muted">Days logged</dt>
              <dd>{previewStats.days}</dd>
            </div>
            <div>
              <dt className="font-sans text-muted">Total time</dt>
              <dd>{formatMinutes(previewStats.minutes)}</dd>
            </div>
            <div>
              <dt className="font-sans text-muted">Range</dt>
              <dd>
                {previewStats.range.length
                  ? `${formatShortDate(previewStats.range[0])} – ${formatShortDate(previewStats.range[previewStats.range.length - 1])}`
                  : '—'}
              </dd>
            </div>
          </dl>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmDemo}
        tone="primary"
        title="Load demo data?"
        body="Your data is set aside, not deleted. Use “Clear demo data” to bring it back. Don't log real time while the demo is loaded; it will be discarded."
        confirmLabel="Load demo"
        onCancel={() => setConfirmDemo(false)}
        onConfirm={() => {
          loadDemo(ctx.today);
          setConfirmDemo(false);
          toast('Demo data loaded');
        }}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Reset all data?"
        body="This permanently deletes every category, log, note and setting stored in this browser. It cannot be undone."
        requireText="RESET"
        confirmLabel="Delete everything"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAll();
          setConfirmReset(false);
        }}
      />
    </Section>
  );
}
