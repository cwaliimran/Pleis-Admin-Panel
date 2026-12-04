import Header from '@/app/common/header/header';
import { TicketingHistoryViewV2 } from '@/sections/transactions/ticketing-history-v2';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ticketing History - Pleis',
};

const Page = () => (
  <div className="min-h-screen pb-12">
    <Header
      links={[
        { name: 'Dashboard', href: '/organizer' },
        { name: 'Transactions', href: '/organizer/transactions-history-v2' },
        { name: 'Ticketing', href: '' },
      ]}
    />

    <TicketingHistoryViewV2 isOrganizer />
  </div>
);

export default Page;
