'use client';

import { TableCell, TableRow } from '@/components/ui/table';
import { Eye } from 'lucide-react';
import { FC } from 'react';
import { LoyaltyEntry } from '../../types/types';
import { BalanceCell, EntryTypeCell, PointsCell, RewardCell, ScopeCell, SourceCell, Stack, TimestampCell } from './cell-parts';
import { openOnRowClick } from '../../../row-click';

interface LoyaltyHistoryTableRowProps {
  item: LoyaltyEntry;
  onView: (item: LoyaltyEntry) => void;
}

const LoyaltyHistoryTableRow: FC<LoyaltyHistoryTableRowProps> = ({ item, onView }) => (
  <TableRow onClick={openOnRowClick(() => onView(item))} className="h-16 cursor-pointer transition-colors hover:bg-[#f5f5f5] dark:hover:bg-[#272727]/50">
    <TableCell>
      <ScopeCell scope={item.scope} clubName={item.clubName} />
    </TableCell>

    <TableCell>
      <Stack primary={<span className="font-medium">{item.userName}</span>} secondary={[item.userClubTier]} />
    </TableCell>

    <TableCell>
      {item.transactionId ? (
        <span title={item.transactionId} className="block truncate font-mono text-xs">
          {item.transactionId}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      )}
    </TableCell>

    <TableCell>
      <EntryTypeCell entryType={item.entryType} />
    </TableCell>

    <TableCell>
      <SourceCell entry={item} />
    </TableCell>

    <TableCell>
      <PointsCell points={item.points} note={item.pointsNote} />
    </TableCell>

    <TableCell>
      <BalanceCell balance={item.balanceAfter} note={item.balanceNote} />
    </TableCell>

    <TableCell>
      <RewardCell reward={item.reward} />
    </TableCell>

    <TableCell>
      <TimestampCell timestamp={item.timestamp} expiresNote={item.expiresNote} />
    </TableCell>

    <TableCell>
      <div className="flex items-center justify-center">
        <button
          title="View details"
          aria-label={`View loyalty entry for ${item.userName}`}
          type="button"
          onClick={() => onView(item)}
          className="bg-muted/60 hover:bg-muted cursor-pointer rounded-full border p-1.5 transition"
        >
          <Eye className="size-3.5" />
        </button>
      </div>
    </TableCell>
  </TableRow>
);

export default LoyaltyHistoryTableRow;
