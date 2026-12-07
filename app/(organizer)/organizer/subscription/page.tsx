import Header from '@/app/common/header/header';
import OrganizerSubscription from '@/sections/subscription/v35/organizer-subscription';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Subscription - Pleis',
};

const Page = () => {
  return (
    <div className="min-h-screen pb-12">
      <Header
        links={[
          { name: 'Dashboard', href: '/organizer' },
          { name: 'Subscription', href: '' },
        ]}
      />

      <OrganizerSubscription />
    </div>
  );
};

export default Page;
