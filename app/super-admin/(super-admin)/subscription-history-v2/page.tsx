import Header from '@/app/common/header/header';
import { SubscriptionHistoryViewV2 } from '@/sections/transactions/subscription-history-v2';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Subscription History - Pleis',
};

const Page = () => {
  return (
    <div className="min-h-screen pb-12">
      <Header
        links={[
          { name: 'Dashboard', href: '/super-admin' },
          { name: 'Transactions', href: '/super-admin/transactions' },
          { name: 'Subscriptions', href: '' },
        ]}
      />

      <SubscriptionHistoryViewV2 />
    </div>
  );
};

export default Page;
