import Header from '@/app/common/header/header';
import { PayoutsBatchesViewV2 } from '@/sections/transactions/payouts-batches-v2';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Payouts & billing - Pleis',
};

const Page = () => {
  return (
    <div className="min-h-screen pb-12">
      <Header
        links={[
          { name: 'Dashboard', href: '/super-admin' },
          { name: 'Transactions', href: '' },
          { name: 'Payouts & billing', href: '' },
        ]}
      />

      <PayoutsBatchesViewV2 />
    </div>
  );
};

export default Page;
