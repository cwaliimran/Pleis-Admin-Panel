import Header from '@/app/common/header/header';
import AdminSubscriptionView from '@/sections/subscription/v35/admin-subscription-view';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Subscription Management - Pleis',
};

const Page = () => {
  return (
    <div className="min-h-screen pb-12">
      <Header
        links={[
          { name: 'Dashboard', href: '/super-admin' },
          { name: 'Admin Subscription', href: '' },
        ]}
      />

      <AdminSubscriptionView />
    </div>
  );
};

export default Page;
