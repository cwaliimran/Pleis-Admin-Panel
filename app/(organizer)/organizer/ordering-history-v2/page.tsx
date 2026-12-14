import Header from '@/app/common/header/header';
import { OrderingHistoryViewV2 } from '@/sections/transactions/ordering-history-v2';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ordering History - Pleis',
};

const Page = () => {
  return (
    <div className="min-h-screen pb-12">
      <Header
        links={[
          { name: 'Dashboard', href: '/organizer' },
          { name: 'Ordering', href: '' },
        ]}
      />

      <OrderingHistoryViewV2 isOrganizer />
    </div>
  );
};

export default Page;
