'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import CustomBadge from '@/components/ui/custom-badge';
import { showError, showSuccess } from '@/utils/toast';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FC, useCallback, useEffect, useState } from 'react';

interface ReconciliationException {
  code: string;
  expected?: boolean;
  note?: string;
  documentType?: string;
  documentNumber?: string;
  module?: string;
  orderId?: string | null;
  orderReference?: string;
  ledgerEntryId?: string | null;
  issuedAt?: string | null;
}

interface ReconciliationReport {
  runAt: string;
  trigger: 'cron' | 'manual';
  ok: boolean;
  summary: Record<string, number>;
  exceptions: ReconciliationException[];
  truncated?: boolean;
}

const CODE_LABEL: Record<string, string> = {
  DOCUMENT_WITHOUT_CAPTURE: 'Document without a captured payment',
  CAPTURE_WITHOUT_DOCUMENT: 'Captured payment without a document',
  CONFIRMATION_WITHOUT_PDF: 'Confirmation without a stored PDF',
  CONFIRMATION_EMAIL_BOUNCED: 'Confirmation email bounced',
  REFUND_WITHOUT_DOCUMENT: 'Refund without its document',
  REFUND_WITHOUT_EMAIL: 'Refund email not sent',
  REFUND_EMAIL_BOUNCED: 'Refund email bounced',
  SERVICE_FEE_STORNO: 'Service fee storno (must not exist)',
  CANCEL_FEE_INVOICE_MISSING: 'Cancel fee invoice missing',
  DOCUMENT_FOR_DECLINED_REFUND: 'Document issued for a declined refund',
  FEE_NOT_ON_COMMISSION_INVOICE: 'Refund fee / penalty not on a commission eRačun',
};

const zagreb = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { timeZone: 'Europe/Zagreb', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

/** Daily document reconciliation (Billko v3.5 §13.3): exceptions for operations; target zero. */
const DocumentReconciliationPanel: FC<{ apiFetch: (path: string, init?: RequestInit) => Promise<Response> }> = ({ apiFetch }) => {
  const [report, setReport] = useState<ReconciliationReport | null>(null);
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await apiFetch('admin/fiscal-documents/reconciliation?limit=1');
      if (!response.ok) return;
      const body = await response.json();
      setReport(body?.data?.latest || null);
    } catch {
      // The panel stays hidden; the list itself is unaffected.
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async () => {
    setRunning(true);
    try {
      const response = await apiFetch('admin/fiscal-documents/reconciliation/run', { method: 'POST' });
      if (!response.ok) throw new Error('run_failed');
      await load();
      showSuccess('Reconciliation finished');
    } catch {
      showError('Could not run the reconciliation');
    } finally {
      setRunning(false);
    }
  };

  if (!report) return null;
  const open_ = report.exceptions.filter((e) => !e.expected);
  const later = report.exceptions.filter((e) => e.expected);
  const counts = (list: ReconciliationException[]) =>
    Object.entries(
      list.reduce<Record<string, number>>((acc, e) => {
        acc[e.code] = (acc[e.code] || 0) + 1;
        return acc;
      }, {})
    );

  return (
    <Card className="dark:bg-secondary mt-5 gap-3 px-4 py-4 shadow-md md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-base font-semibold">Document reconciliation</h3>
          <CustomBadge variant={report.ok ? 'success' : 'error'}>{report.ok ? 'No exceptions' : `${open_.length} exception${open_.length === 1 ? '' : 's'}`}</CustomBadge>
          {later.length > 0 && <CustomBadge variant="default">{`${later.length} held by a Billko flag`}</CustomBadge>}
          <span className="text-muted-foreground text-xs">{`Last run ${zagreb(report.runAt)} (${report.trigger})`}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={running} onClick={run}>
            {running ? 'Running…' : 'Run now'}
          </Button>
          {report.exceptions.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
              {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {open ? 'Hide' : 'Show'}
            </Button>
          )}
        </div>
      </div>

      {report.exceptions.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs">
          {counts(open_).map(([code, n]) => (
            <span key={code} className="rounded-md border border-red-200 px-2 py-0.5 text-red-700 dark:border-red-900 dark:text-red-300">{`${CODE_LABEL[code] || code}: ${n}`}</span>
          ))}
          {counts(later).map(([code, n]) => (
            <span key={`later-${code}`} className="text-muted-foreground rounded-md border px-2 py-0.5">{`${CODE_LABEL[code] || code}: ${n} (Billko flag off)`}</span>
          ))}
        </div>
      )}

      {open && (
        <div className="max-h-80 overflow-auto rounded-lg border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 sticky top-0">
              <tr>
                <th className="px-3 py-2">Exception</th>
                <th className="px-3 py-2">Module</th>
                <th className="px-3 py-2">Document / Refund ID</th>
                <th className="px-3 py-2">Order</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Note</th>
              </tr>
            </thead>
            <tbody>
              {report.exceptions.map((e, idx) => (
                <tr key={`${e.code}-${idx}`} className={`border-t ${e.expected ? 'text-muted-foreground' : ''}`}>
                  <td className="px-3 py-2">{CODE_LABEL[e.code] || e.code}</td>
                  <td className="px-3 py-2">{e.module || '—'}</td>
                  <td className="px-3 py-2 font-mono">{e.documentNumber || '—'}</td>
                  <td className="px-3 py-2 font-mono">{e.orderReference || e.orderId || '—'}</td>
                  <td className="px-3 py-2">{zagreb(e.issuedAt)}</td>
                  <td className="px-3 py-2">{e.note || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {report.truncated && <p className="text-muted-foreground px-3 py-2 text-xs">The list is truncated to the first 500 exceptions.</p>}
        </div>
      )}
    </Card>
  );
};

export default DocumentReconciliationPanel;
