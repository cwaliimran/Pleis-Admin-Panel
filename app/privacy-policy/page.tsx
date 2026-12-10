import { Metadata } from 'next';

import PublicLegalDocument from '@/components/legal/PublicLegalDocument';

export const metadata: Metadata = {
  title: 'Privacy Policy - Pleis',
};

// Linked from the login / password screens ("By continuing, you agree to our … Privacy Policy").
const Page = () => <PublicLegalDocument type="privacy_policy" />;

export default Page;
