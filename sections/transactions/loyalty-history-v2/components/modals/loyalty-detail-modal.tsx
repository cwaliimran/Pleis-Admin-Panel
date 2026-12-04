'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FC } from 'react';
import { formatPoints, formatSignedPoints as signed } from '../../forms/format';
import { LoyaltyEntry } from '../../types/types';
import { InfoLine, SectionHeading } from '../table/detail-parts';

interface LoyaltyDetailModalProps {
  open: boolean;
  onClose: () => void;
  entry: LoyaltyEntry | null;
}

const LoyaltyDetailModal: FC<LoyaltyDetailModalProps> = ({ open, onClose, entry }) => {
  if (!entry) return null;

  const { entry: entryInfo, pointMath, reward, rewardEmptyNote } = entry.detail;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="dark:bg-secondary flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[600px]">
        <DialogHeader className="shrink-0 border-b px-4 py-4 pr-14 text-left">
          <DialogTitle className="text-base">Loyalty entry · {entry.userName}</DialogTitle>
          <DialogDescription className="text-xs">
            <span className="capitalize">{entry.scope}</span> scope · {entry.timestamp}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 divide-y overflow-y-auto px-4 pb-5 [&>section]:py-4">
          <section>
            <SectionHeading title="Entry" />
            <InfoLine label="Type" value={entryInfo.type} />
            <InfoLine label="Source" value={entryInfo.source} />
            <InfoLine label="Description" value={entryInfo.description} />
            <InfoLine label="Paired entry" value={entryInfo.pairedEntryNote} />
            <InfoLine label="Transaction" value={entryInfo.transactionId || '—'} />
          </section>

          <section>
            <SectionHeading title="Point math" />
            <InfoLine label="Base points" value={formatPoints(pointMath.basePoints)} />
            <InfoLine label="Promotion delta" value={signed(pointMath.promotionDelta)} />
            <InfoLine label="Total change" value={signed(pointMath.totalChange)} />
            <InfoLine label="Balance after" value={formatPoints(pointMath.balanceAfter)} />
            <InfoLine label="Tier / status at the time" value={pointMath.tierStatusAtTime} />
            <InfoLine label="Expires" value={pointMath.expires} />
          </section>

          <section>
            <SectionHeading title="Reward" />
            {reward ? (
              <>
                <InfoLine label="Reward" value={reward.label} />
                <InfoLine label="Kind" value={reward.kind === 'internal' ? 'Internal' : 'Third-party partner'} />
                <InfoLine label="Source" value={reward.source} />
                <InfoLine label="QR issued" value={reward.qrIssued ? 'Yes' : 'No'} />
                <InfoLine label="Collection" value={reward.collection} />
                <InfoLine label="Collected by" value={reward.collectedBy} />
                <InfoLine label="Collected via" value={reward.collectedVia} />
              </>
            ) : (
              <p className="text-muted-foreground text-sm">{rewardEmptyNote}</p>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoyaltyDetailModal;
