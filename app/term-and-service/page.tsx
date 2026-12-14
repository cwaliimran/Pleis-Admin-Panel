import { Metadata } from 'next';

import PublicLegalDocument from '@/components/legal/PublicLegalDocument';

export const metadata: Metadata = {
  title: 'Partner Terms and Conditions - Pleis',
};

// Linked from the login / password screens ("By continuing, you agree to our Terms …").
const Page = () => <PublicLegalDocument type="partner_terms" />;

export default Page;
