import { Button } from '@/components/ui/button';
import CustomBadge, { type CustomBadgeVariant } from '@/components/ui/custom-badge';
import { FC, ReactNode } from 'react';
import { PaymentAttempt, TransactionDocument } from '../../types/types';

export const DetailSection: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <section className="py-4">
    <h3 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">{title}</h3>
    {children}
  </section>
);

export const InfoLine: FC<{ label: string; value?: ReactNode }> = ({ label, value }) => {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="grid items-center gap-1 py-1.5 text-sm sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
      <span className="text-muted-foreground">{label}</span>
      <div className="font-medium [overflow-wrap:anywhere]">{value}</div>
    </div>
  );
};

export const DocumentCard: FC<{ document: TransactionDocument; onView: () => void; onDownload: () => void }> = ({ document, onView, onDownload }) => (
  <div className="bg-muted/30 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gray-100 text-[10px] font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
        {document.code}
      </div>
      <div>
        <p className="text-sm font-medium [overflow-wrap:anywhere]">{document.label}</p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <Button variant="outline" size="sm" onClick={onView}>
        View
      </Button>
      <Button variant="outline" size="sm" onClick={onDownload}>
        Download
      </Button>
    </div>
  </div>
);

const ATTEMPT_STATUS_LABEL: Record<PaymentAttempt['status'], string> = {
  succeeded: 'Succeeded',
  failed: 'Failed',
  refunded: 'Refunded',
};

const ATTEMPT_STATUS_VARIANTS: Record<PaymentAttempt['status'], CustomBadgeVariant> = {
  succeeded: 'success',
  failed: 'error',
  refunded: 'info',
};

export const PaymentAttemptRow: FC<{ attempt: PaymentAttempt }> = ({ attempt }) => (
  <div className="bg-muted/30 flex flex-wrap items-center gap-3 rounded-lg border p-3">
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
      {attempt.index}
    </div>
    <CustomBadge variant={ATTEMPT_STATUS_VARIANTS[attempt.status]}>{ATTEMPT_STATUS_LABEL[attempt.status]}</CustomBadge>
    <p className="text-muted-foreground text-sm [overflow-wrap:anywhere]">{attempt.detail.split(' · gate:')[0]}</p>
  </div>
);
