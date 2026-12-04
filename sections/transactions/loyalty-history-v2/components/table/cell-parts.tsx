import CustomBadge from '@/components/ui/custom-badge';
import { FC, ReactNode } from 'react';
import { COLLECTION_CONFIG, ENTRY_TYPE_CONFIG, POINTS_CLASS, SCOPE_CONFIG } from '../../config/config';
import { formatPoints, formatSignedPoints } from '../../forms/format';
import { EntryType, LoyaltyEntry, LoyaltyReward, LoyaltyScope } from '../../types/types';

const EARNING_ENTRY_TYPES: EntryType[] = ['earn', 'reward_grant'];

export const Stack: FC<{ primary: ReactNode; secondary?: ReactNode[] }> = ({ primary, secondary = [] }) => (
  <div className="min-w-0 space-y-0.5 whitespace-normal">
    <div className="text-sm leading-5">{primary}</div>
    {secondary
      .filter((line) => line !== undefined && line !== null && line !== '')
      .map((line, idx) => (
        <p key={idx} className="text-muted-foreground text-xs leading-4 break-words">
          {line}
        </p>
      ))}
  </div>
);

export const ScopeCell: FC<{ scope: LoyaltyScope; clubName?: string }> = ({ scope, clubName }) => {
  const config = SCOPE_CONFIG[scope];
  return <Stack primary={<CustomBadge variant={config.variant}>{config.label}</CustomBadge>} secondary={[clubName]} />;
};

export const EntryTypeCell: FC<{ entryType: EntryType }> = ({ entryType }) => {
  const config = ENTRY_TYPE_CONFIG[entryType];
  return (
    <Stack
      primary={<CustomBadge variant={config.variant}>{config.label}</CustomBadge>}
      secondary={[
        <span key="entry-type" className="font-mono text-[11px]">
          {entryType}
        </span>,
      ]}
    />
  );
};

export const SourceCell: FC<{ entry: LoyaltyEntry }> = ({ entry }) => {
  const showEarningMode = entry.scope === 'global' && EARNING_ENTRY_TYPES.includes(entry.entryType);
  return (
    <Stack
      primary={<span className="font-medium">{entry.sourceType}</span>}
      secondary={
        showEarningMode
          ? [
              <span key="earning-mode" className="font-mono text-[11px]">
                {entry.earningMode}
              </span>,
              entry.description,
            ]
          : [entry.sourceNote]
      }
    />
  );
};

export const PointsCell: FC<{ points: number; note?: string }> = ({ points, note }) => (
  <Stack primary={<span className={`font-semibold tabular-nums ${POINTS_CLASS(points)}`}>{formatSignedPoints(points)}</span>} secondary={[note]} />
);

export const BalanceCell: FC<{ balance: number; note?: string }> = ({ balance, note }) => (
  <Stack primary={<span className="font-medium tabular-nums">{formatPoints(balance)}</span>} secondary={[note]} />
);

export const TimestampCell: FC<{ timestamp: string; expiresNote?: string }> = ({ timestamp, expiresNote }) => (
  <Stack primary={<span className="tabular-nums">{timestamp}</span>} secondary={[expiresNote]} />
);

export const RewardCell: FC<{ reward: LoyaltyReward | null }> = ({ reward }) => {
  if (!reward) return <span className="text-muted-foreground">—</span>;

  const status = reward.collectedBy ? (
    `QR · collected by ${reward.collectedBy}`
  ) : (
    <span className="flex flex-wrap items-center gap-1">
      {reward.qrIssued && 'QR issued ·'}
      <CustomBadge variant={COLLECTION_CONFIG[reward.collection].variant}>{reward.collection}</CustomBadge>
    </span>
  );

  return <Stack primary={<span className="font-medium">{reward.label}</span>} secondary={[status]} />;
};
