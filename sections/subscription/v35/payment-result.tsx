'use client';

/**
 * Where Monri sends the organizer back after a subscription payment (through the backend's
 * /web-return or /web-cancel). Shows the result; a payment still being confirmed is checked
 * again for a short while.
 */
import { Button } from '@/components/ui/button';
import { useGetSubscriptionPaymentStatusQuery } from '@/store/Reducer/company-subscription-api';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FC, useEffect, useState } from 'react';
import { eur } from './format';

const MAX_CHECKS = 10;

const PaymentResult: FC = () => {
  const params = useSearchParams();
  const order = params.get('order') || '';
  const [checks, setChecks] = useState(0);
  const { data, isError, refetch } = useGetSubscriptionPaymentStatusQuery({ order }, { skip: !order });

  const result = data?.result || (params.get('result') === 'cancelled' ? 'cancelled' : undefined);

  // Still being confirmed: ask again every 3 seconds, at most MAX_CHECKS times.
  useEffect(() => {
    if (data?.result !== 'pending' || checks >= MAX_CHECKS) return;
    const t = setTimeout(() => {
      setChecks((n) => n + 1);
      refetch();
    }, 3000);
    return () => clearTimeout(t);
  }, [data?.result, checks, refetch]);

  const view = (() => {
    if (!order || isError) return { icon: XCircle, tone: 'text-red-600', title: 'Payment not found', text: 'Open your subscription to see its current state.' };
    if (!result) return { icon: Clock, tone: 'text-amber-600', title: 'Checking the payment…', text: '' };
    if (result === 'approved') {
      return {
        icon: CheckCircle2,
        tone: 'text-green-600',
        title: 'Payment approved',
        text: data?.kind === 'upgrade' ? 'Your upgrade is active.' : 'Your subscription is active.',
      };
    }
    if (result === 'pending') {
      return {
        icon: Clock,
        tone: 'text-amber-600',
        title: 'Payment is being confirmed',
        text: checks >= MAX_CHECKS ? 'This can take a few minutes. Your subscription updates as soon as Monri confirms it.' : '',
      };
    }
    if (result === 'cancelled') return { icon: XCircle, tone: 'text-gray-500', title: 'Payment cancelled', text: 'Nothing was charged.' };
    return { icon: XCircle, tone: 'text-red-600', title: 'Payment declined', text: 'Nothing was charged. You can try again with another card.' };
  })();
  const Icon = view.icon;

  return (
    <div className="dark:bg-secondary mx-auto mt-10 max-w-md space-y-4 rounded-2xl bg-white p-8 text-center shadow-sm">
      <Icon className={`mx-auto h-12 w-12 ${view.tone}`} />
      <h1 className="text-xl font-bold">{view.title}</h1>
      {data?.amount ? <p className="text-2xl font-semibold tabular-nums">{eur(data.amount)}</p> : null}
      {view.text && <p className="text-muted-foreground text-sm">{view.text}</p>}
      <Button asChild className="w-full">
        <Link href="/organizer/subscription">Back to subscription</Link>
      </Button>
    </div>
  );
};

export default PaymentResult;
