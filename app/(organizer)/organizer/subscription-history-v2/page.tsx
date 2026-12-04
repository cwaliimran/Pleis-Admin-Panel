import Header from '@/app/common/header/header';
import { SubscriptionHistoryViewV2 } from '@/sections/transactions/subscription-history-v2';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Subscription Transactions - Pleis',
};

const Page = () => {
  return (
    <div className="min-h-screen pb-12">
      <Header
        links={[
          { name: 'Dashboard', href: '/organizer' },
          { name: 'Transactions', href: '/organizer/transactions-history-v2' },
          { name: 'Subscription transactions', href: '' },
        ]}
      />

      <SubscriptionHistoryViewV2 isOrganizer />
    </div>
  );
};

export default Page;
