import CustomBadge from '@/components/ui/custom-badge';
import { Card, CardHeader } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { FC, ReactNode } from 'react';

interface PayoutsStatCardProps {
  title: string;
  value: string;
  note: string;
  raise?: string;
  action?: ReactNode;
}

const PayoutsStatCard: FC<PayoutsStatCardProps> = ({ title, value, note, raise, action }) => (
  <Card className="dark:bg-secondary rounded-xl">
    <CardHeader className="flex h-full flex-col">
      <h3 className="text-md font-semibold">{title}</h3>

      <p className="mt-2 text-3xl font-bold tabular-nums">{value}</p>

      <div className="mt-1 flex items-end justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{note}</p>
        {raise && !action && (
          <CustomBadge variant="success" className="shrink-0 gap-1">
            <TrendingUp className="h-4 w-4" />
            <span>{raise}</span>
          </CustomBadge>
        )}
      </div>

      {action && <div className="mt-auto pt-4">{action}</div>}
    </CardHeader>
  </Card>
);

export default PayoutsStatCard;
