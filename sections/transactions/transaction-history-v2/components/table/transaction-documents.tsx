'use client';

import { Button } from '@/components/ui/button';
import CustomBadge, { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { showError, showSuccess } from '@/utils/toast';
import { FC, useCallback, useEffect, useState } from 'react';
import { DocumentCode, TransactionDocument } from '../../types/types';
import { DocumentCard } from './detail-parts';

/** One row of GET …/fiscal-documents/by-transaction/:entryId (Billko v3.5 §10.3). */
export interface LinkedDocument {
  type: 'payment_confirmation' | 'cancellation_confirmation' | 'invoice' | 'refund_email';
  kind?: string;
  label: string;
  number: string | null;
  id: string;
  status: string;
  issuedAt: string | null;
  amount?: number;
  refundNumber?: string | null;
  available: boolean;
  path: string | null;
  canResend: boolean;
  resendPath?: string | null;
  email?: {
    to: string | null;
    sentAt: string | null;
    deliveryStatus: string;
    resends: { at: string; channel: string; ok: boolean; deliveryStatus: string | null; error: string | null }[];
  } | null;
}

const CODE: Record<LinkedDocument['type'], DocumentCode> = {
  payment_confirmation: 'CONF',
  cancellation_confirmation: 'STORNO',
  invoice: 'INV',
  refund_email: 'CONF',
};

const DELIVERY_VARIANT: Record<string, CustomBadgeVariant> = {
  delivered: 'success',
  sent: 'info',
  pending: 'warning',
  bounced: 'error',
};

const zagreb = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { timeZone: 'Europe/Zagreb', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

const DeliveryLine: FC<{ email: NonNullable<LinkedDocument['email']> }> = ({ email }) => (
  <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
    <CustomBadge variant={DELIVERY_VARIANT[email.deliveryStatus] || 'warning'}>{email.sentAt ? email.deliveryStatus : 'not sent'}</CustomBadge>
    {email.sentAt && <span>{`Sent ${zagreb(email.sentAt)}${email.to ? ` to ${email.to}` : ''}`}</span>}
    {email.resends.length > 0 && (
      <span>{`Resent ${email.resends.length}× · last ${zagreb(email.resends[email.resends.length - 1].at)} (${email.resends[email.resends.length - 1].channel})`}</span>
    )}
  </div>
);

interface TransactionDocumentsProps {
  entryId: string;
  /** admin | organizer: the API prefix of this panel. */
  prefix: 'admin' | 'organizer';
  apiFetch: (path: string, init?: RequestInit) => Promise<Response>;
  onOpenDocument: (document: TransactionDocument, mode: 'view' | 'download') => void;
  /** Shown while the list loads or if it cannot be loaded. */
  fallback: TransactionDocument[];
}

/**
 * Every document of the transaction and its refunds: payment confirmation,
 * cancellation confirmation(s), invoices, and the refund emails sent with their
 * delivery status. Resend is a logged action (#36; Monri v1.9 §6.6).
 */
const TransactionDocuments: FC<TransactionDocumentsProps> = ({ entryId, prefix, apiFetch, onOpenDocument, fallback }) => {
  const [documents, setDocuments] = useState<LinkedDocument[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [resending, setResending] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await apiFetch(`${prefix}/fiscal-documents/by-transaction/${encodeURIComponent(entryId)}`);
      if (!response.ok) throw new Error('documents_failed');
      const body = await response.json();
      setDocuments(body?.data?.documents || []);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [apiFetch, prefix, entryId]);

  useEffect(() => {
    setDocuments(null);
    void load();
  }, [load]);

  const resend = async (doc: LinkedDocument) => {
    if (!doc.resendPath) return;
    setResending(doc.id);
    try {
      const response = await apiFetch(`${prefix}/${doc.resendPath}`, { method: 'POST' });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const reason = body?.message || body?.translationKey || '';
        if (reason === 'refund_document_pending' || response.status === 409) {
          throw new Error('The refund invoice could not be issued in Billko yet. The email is sent with it once it is issued.');
        }
        throw new Error(reason === 'resend_too_soon' || response.status === 429 ? 'Sent less than a minute ago, try again shortly' : 'The email could not be sent');
      }
      showSuccess(doc.type === 'refund_email' ? `Refund email ${doc.refundNumber || ''} sent again` : `Confirmation ${doc.number} sent again`);
      await load();
    } catch (error) {
      showError(error instanceof Error ? error.message : 'The email could not be sent');
    } finally {
      setResending(null);
    }
  };

  if (!documents) {
    if (!failed && !fallback.length) return <p className="text-muted-foreground mt-3 text-sm">Loading documents…</p>;
    return (
      <div className="mt-3 space-y-2">
        {failed && <p className="text-muted-foreground text-xs">Could not load the full document list; showing what the row carries.</p>}
        {fallback.map((document, idx) => (
          <DocumentCard key={`${document.code}-${idx}`} document={document} onView={() => onOpenDocument(document, 'view')} onDownload={() => onOpenDocument(document, 'download')} />
        ))}
      </div>
    );
  }
  if (!documents.length) return <p className="text-muted-foreground mt-3 text-sm">No documents yet.</p>;

  return (
    <div className="mt-3 space-y-2">
      {documents.map((doc) => {
        const asRow: TransactionDocument = {
          code: CODE[doc.type],
          label: [doc.label, doc.number].filter(Boolean).join(' '),
          subtitle: doc.number || '',
          number: doc.type === 'invoice' ? null : doc.number,
          id: doc.type === 'invoice' ? doc.id : undefined,
          kind: doc.kind,
        };
        return (
          <div key={`${doc.type}-${doc.id}`} className="bg-muted/30 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gray-100 text-[10px] font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {doc.type === 'refund_email' ? 'MAIL' : CODE[doc.type]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium [overflow-wrap:anywhere]">
                  {asRow.label}
                  {doc.type === 'cancellation_confirmation' && doc.refundNumber ? ` · ${doc.refundNumber}` : ''}
                </p>
                <p className="text-muted-foreground text-xs">
                  {[doc.type === 'refund_email' ? null : doc.status, doc.issuedAt && doc.type !== 'refund_email' ? zagreb(doc.issuedAt) : null, doc.amount ? `€${doc.amount.toFixed(2)}` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {doc.email && <DeliveryLine email={doc.email} />}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {doc.path && (
                <>
                  <Button variant="outline" size="sm" disabled={!doc.available} onClick={() => onOpenDocument(asRow, 'view')}>
                    View
                  </Button>
                  <Button variant="outline" size="sm" disabled={!doc.available} onClick={() => onOpenDocument(asRow, 'download')}>
                    Download
                  </Button>
                </>
              )}
              {doc.canResend && (
                <Button variant="outline" size="sm" disabled={resending === doc.id} onClick={() => resend(doc)}>
                  {resending === doc.id ? 'Sending…' : doc.type === 'refund_email' && !doc.email?.sentAt ? 'Send' : 'Resend'}
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TransactionDocuments;
