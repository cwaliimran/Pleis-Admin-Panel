'use client';

import { Card } from '@/components/ui/card';
import { FC } from 'react';
import { PayoutStatement } from '../../types/types';
import PayoutStatementsTable from './payout-statements-table';

interface PayoutsCardProps {
  payoutStatements: PayoutStatement[];
  onViewLines: (statement: PayoutStatement) => void;
  onConfirmStatement: (id: string) => void;
  onCancelStatement: (id: string) => void;
}

const PayoutsCard: FC<PayoutsCardProps> = ({ payoutStatements, onViewLines, onConfirmStatement, onCancelStatement }) => (
  <Card className="dark:bg-secondary my-5 min-w-0 gap-4 px-2 shadow-md md:px-8">
    <h3 className="border-b pb-4 text-xl font-semibold">Settlement statements</h3>

    <div className="overflow-hidden rounded-lg border">
      <PayoutStatementsTable data={payoutStatements} onViewLines={onViewLines} onConfirm={onConfirmStatement} onCancel={onCancelStatement} />
    </div>
  </Card>
);

export default PayoutsCard;
