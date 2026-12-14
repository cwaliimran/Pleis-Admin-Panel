import CustomBadge from '@/components/ui/custom-badge';
import { FC } from 'react';
import { FULFILMENT_CONFIG, PAYMENT_CONFIG, SETTLEMENT_CONFIG } from '../../config/config';
import { Order, PaymentStatus, SettlementStatus, SettlementTrack } from '../../types/types';

export const FulfilmentCell: FC<Pick<Order, 'fulfilment' | 'cancelReason' | 'customerNotified'>> = ({
  fulfilment,
  cancelReason,
  customerNotified,
}) => {
  const config = FULFILMENT_CONFIG[fulfilment];
  return (
    <div className="space-y-1">
      <CustomBadge variant={config.variant}>{config.label}</CustomBadge>
      {cancelReason && (
        <p className="flex flex-wrap items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          {cancelReason}
          {customerNotified === true && ' · notified'}
          {customerNotified === false && (
            <>
              {' · '}
              <CustomBadge variant="error">customer not notified</CustomBadge>
            </>
          )}
        </p>
      )}
    </div>
  );
};

export const PaymentCell: FC<{ payment: PaymentStatus }> = ({ payment }) => {
  const config = PAYMENT_CONFIG[payment];
  return <CustomBadge variant={config.variant}>{config.label}</CustomBadge>;
};

export const SettlementCell: FC<{ status: SettlementStatus; track: SettlementTrack }> = ({ status, track }) => {
  if (track === 'none') return <CustomBadge>no track</CustomBadge>;
  if (!status) return <CustomBadge>–</CustomBadge>;
  return <CustomBadge variant={SETTLEMENT_CONFIG[status].variant}>{status}</CustomBadge>;
};
