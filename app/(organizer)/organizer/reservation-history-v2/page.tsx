import Header from '@/app/common/header/header';
import { ReservationHistoryViewV2 } from '@/sections/transactions/reservation-history-v2';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reservations History - Pleis',
};

const Page = () => (
  <div className="min-h-screen pb-12">
    <Header
      links={[
        { name: 'Dashboard', href: '/organizer' },
        { name: 'Transactions', href: '/organizer/transactions-history-v2' },
        { name: 'Reservations', href: '' },
      ]}
    />

    <ReservationHistoryViewV2 isOrganizer />
  </div>
);

export default Page;
