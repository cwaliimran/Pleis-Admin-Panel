import Header from '@/app/common/header/header';
import { LoyaltyHistoryViewV2 } from '@/sections/transactions/loyalty-history-v2';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Loyalty History - Pleis',
};

const Page = () => (
  <div className="min-h-screen pb-12">
    <Header
      links={[
        { name: 'Dashboard', href: '/organizer' },
        { name: 'Transactions', href: '/organizer/transactions-history-v2' },
        { name: 'Loyalty', href: '' },
      ]}
    />

    <LoyaltyHistoryViewV2 isOrganizer />
  </div>
);

export default Page;
