import CustomBadge from '@/components/ui/custom-badge';
import { FC } from 'react';
import { SETTLEMENT_CONFIG, STATUS_CONFIG } from '../../config/config';
import { ResaleProtection, SettlementStatus, Ticket, TicketStatus } from '../../types/types';

const RESALE_PROTECTION_LABEL: Record<ResaleProtection, string | null> = {
  none: null,
  name: 'Resale protection: name',
  name_oib: 'Resale protection: name_oib',
};

export const TicketTypeCell: FC<Pick<Ticket, 'ticketTypeLabel' | 'usageNote' | 'resaleProtection' | 'holderDataMissing'>> = ({
  ticketTypeLabel,
  usageNote,
  resaleProtection,
  holderDataMissing,
}) => {
  const resaleLabel = RESALE_PROTECTION_LABEL[resaleProtection];

  return (
    <div>
      <p>{ticketTypeLabel}</p>
      {usageNote && <p className="text-muted-foreground text-[11px]">{usageNote}</p>}
      {resaleLabel && (
        <p className="text-muted-foreground flex flex-wrap items-center gap-1 text-[11px]">
          {resaleLabel}
          {holderDataMissing && <CustomBadge variant="error">holder data missing</CustomBadge>}
        </p>
      )}
    </div>
  );
};

export const StatusCell: FC<{ status: TicketStatus }> = ({ status }) => <CustomBadge variant={STATUS_CONFIG[status].variant}>{status}</CustomBadge>;

export const SettlementCell: FC<{ status: SettlementStatus; note?: string }> = ({ status, note }) => {
  if (!status) return <span className="text-gray-400">—</span>;
  const config = SETTLEMENT_CONFIG[status];
  return (
    <div className="max-w-40">
      <CustomBadge variant={config.variant}>{config.label}</CustomBadge>
      {note && <p className="text-muted-foreground mt-0.5 text-[11px]">{note}</p>}
    </div>
  );
};
