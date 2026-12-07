import Header from '@/app/common/header/header';
import PaymentResult from '@/sections/subscription/v35/payment-result';
import { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Subscription payment - Pleis',
};

const Page = () => (
  <div className="min-h-screen pb-12">
    <Header
      links={[
        { name: 'Dashboard', href: '/organizer' },
        { name: 'Subscription', href: '/organizer/subscription' },
        { name: 'Payment', href: '' },
      ]}
    />
    <Suspense>
      <PaymentResult />
    </Suspense>
  </div>
);

export default Page;
