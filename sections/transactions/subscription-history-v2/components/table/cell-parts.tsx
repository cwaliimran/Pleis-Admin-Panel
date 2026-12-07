import CustomBadge from '@/components/ui/custom-badge';
import { RootState } from '@/store/store';
import { Download } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { FC } from 'react';
import { useSelector } from 'react-redux';
import { openFiscalDocument } from '../../../module-history-shared';
import { STATUS_CONFIG } from '../../config/config';
import { SubscriptionInvoice, SubscriptionTransactionStatus } from '../../types/types';

export const StatusCell: FC<{ status: SubscriptionTransactionStatus }> = ({ status }) => {
  const config = STATUS_CONFIG[status];
  return <CustomBadge variant={config.variant}>{config.label}</CustomBadge>;
};

export const InvoiceCell: FC<{ invoice: SubscriptionInvoice | null }> = ({ invoice }) => {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const isOrganizer = (usePathname() || '').startsWith('/organizer');
  if (!invoice) return <span className="text-gray-400 dark:text-gray-500">No invoice</span>;

  return (
    <span className="inline-flex items-center gap-2">
      {invoice.number}
      {invoice.downloadable && (
        <button
          type="button"
          title="Download invoice"
          aria-label={`Download invoice ${invoice.number}`}
          onClick={() => openFiscalDocument(user?.token, isOrganizer, { label: `Invoice ${invoice.number}`, id: invoice.id, number: invoice.number }, 'download')}
          className="bg-muted/60 hover:bg-muted cursor-pointer rounded-full border p-1.5 transition"
        >
          <Download className="size-3.5" />
        </button>
      )}
    </span>
  );
};
