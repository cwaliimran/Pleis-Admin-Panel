import CustomBadge from '@/components/ui/custom-badge';
import { showSuccess } from '@/utils/toast';
import { Download } from 'lucide-react';
import { FC } from 'react';
import { STATUS_CONFIG } from '../../config/config';
import { SubscriptionInvoice, SubscriptionTransactionStatus } from '../../types/types';

export const StatusCell: FC<{ status: SubscriptionTransactionStatus }> = ({ status }) => {
  const config = STATUS_CONFIG[status];
  return <CustomBadge variant={config.variant}>{config.label}</CustomBadge>;
};

export const InvoiceCell: FC<{ invoice: SubscriptionInvoice | null }> = ({ invoice }) => {
  if (!invoice) return <span className="text-gray-400 dark:text-gray-500">No invoice</span>;

  return (
    <span className="inline-flex items-center gap-2">
      {invoice.number}
      {invoice.downloadable && (
        <button
          type="button"
          title="Download invoice"
          aria-label={`Download invoice ${invoice.number}`}
          onClick={() => showSuccess(`Downloading invoice ${invoice.number}`)}
          className="bg-muted/60 hover:bg-muted cursor-pointer rounded-full border p-1.5 transition"
        >
          <Download className="size-3.5" />
        </button>
      )}
    </span>
  );
};
