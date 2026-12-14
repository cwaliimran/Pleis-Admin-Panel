import { Card, CardHeader } from '@/components/ui/card';
import CustomBadge from '@/components/ui/custom-badge';
import { TrendingUp } from 'lucide-react';
import { FC } from 'react';
import { TransactionStat } from '../../types/types';

const TransactionStatCard: FC<{ stat: TransactionStat }> = ({ stat }) => (
  <Card className="dark:bg-secondary rounded-xl">
    <CardHeader>
      <h3 className="text-md font-semibold">{stat.title}</h3>

      <div className="mt-2 flex items-center justify-between">
        <p className="text-3xl font-bold tabular-nums">{stat.value}</p>
        {stat.raise && (
          <CustomBadge variant="success" className="gap-1">
            <TrendingUp className="size-4" />
            {stat.raise}
          </CustomBadge>
        )}
      </div>

      {stat.note && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{stat.note}</p>}
    </CardHeader>
  </Card>
);

export default TransactionStatCard;
