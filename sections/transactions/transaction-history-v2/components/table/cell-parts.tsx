import CustomBadge from '@/components/ui/custom-badge';
import { FC } from 'react';
import { CATEGORY_CONFIG, DOCUMENT_LABEL, FISCALIZATION_VARIANTS, SETTLEMENT_VARIANTS, TRANSACTION_STATUS_VARIANTS } from '../../config/config';
import { DocumentCode, FiscalizationStatus, SettlementStatus, TransactionCategory, TransactionStatus } from '../../types/types';

export const CategoryTypeCell: FC<{ category: TransactionCategory; status: TransactionStatus }> = ({ category, status }) => {
  const config = CATEGORY_CONFIG[category];
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 font-medium">
        <span className={`size-2 shrink-0 rounded-full ${config.dotClassName}`} />
        {config.label}
      </div>
      <CustomBadge variant={TRANSACTION_STATUS_VARIANTS[status]}>{status}</CustomBadge>
    </div>
  );
};

export const SettlementCell: FC<{ status: SettlementStatus; note?: string }> = ({ status, note }) => (
  <div className="space-y-1">
    {status ? <CustomBadge variant={SETTLEMENT_VARIANTS[status]}>{status}</CustomBadge> : <span className="text-muted-foreground">—</span>}
    {note && <p className="text-muted-foreground text-xs [overflow-wrap:anywhere]">{note}</p>}
  </div>
);

export const FiscalizationCell: FC<{ status: FiscalizationStatus }> = ({ status }) =>
  status ? <CustomBadge variant={FISCALIZATION_VARIANTS[status]}>{status}</CustomBadge> : <span className="text-muted-foreground">—</span>;

/** Logging Schema v17 document_status: which documents exist, which are missing or failed (P14 #6). */
const DOCUMENT_STATUS_TEXT: Record<string, { label: string; className: string }> = {
  GENERATED: { label: 'Generated', className: 'text-emerald-600 dark:text-emerald-400' },
  PENDING: { label: 'Pending', className: 'text-amber-600 dark:text-amber-400' },
  FAILED: { label: 'Failed', className: 'text-red-600 dark:text-red-400' },
  NONE: { label: 'None (off-app)', className: 'text-gray-400' },
};

export const DocumentStatusLine: FC<{ status?: string | null }> = ({ status }) => {
  const config = status ? DOCUMENT_STATUS_TEXT[status] : undefined;
  if (!config) return null;
  return <p className={`mt-1 text-[11px] font-medium ${config.className}`}>{config.label}</p>;
};

export const DocumentBadges: FC<{ documents: DocumentCode[] }> = ({ documents }) => {
  if (!documents.length) return <span className="text-gray-400">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {documents.map((code, idx) => (
        <span
          key={`${code}-${idx}`}
          className="rounded-md border border-gray-300 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 dark:border-gray-600 dark:text-gray-300"
        >
          {DOCUMENT_LABEL[code]}
        </span>
      ))}
    </div>
  );
};
