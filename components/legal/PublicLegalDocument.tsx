'use client';

import { Download } from 'lucide-react';

import { AppLoading } from '@/components/atoms/app-loading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { legalDocumentPdfUrl, LegalDocumentType, useGetPublicLegalDocumentsQuery } from '@/store/Reducer/legal';
import '@/app/common/terms-html.css';

const formatDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString('hr-HR') : '');

/** Current published version of a legal document, as the super admin publishes it in Settings → Terms. */
export default function PublicLegalDocument({ type }: { type: LegalDocumentType }) {
  const { data, isLoading, isError, refetch } = useGetPublicLegalDocumentsQuery([type], { refetchOnMountOrArgChange: true });

  if (isLoading) return <AppLoading />;

  const doc = data?.data?.find((d) => d.type === type);

  return (
    <div className="dark:bg-secondary min-h-screen p-10">
      {isError ? (
        <div className="flex flex-col items-start gap-2 text-sm">
          <p>The document could not be loaded.</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : !doc ? (
        <p className="text-sm">Not published yet</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-foreground text-2xl font-bold">{doc.title}</h1>
              <p className="text-muted-foreground mt-1 text-xs">
                Version {doc.version}
                {doc.effectiveDate ? ` · effective ${formatDate(doc.effectiveDate)}` : ''}
              </p>
            </div>
            <Button variant="outline" size="sm" asChild className="flex items-center gap-2">
              <a href={legalDocumentPdfUrl(doc.type, doc.version)} target="_blank" rel="noopener noreferrer">
                <Download className="h-4 w-4" /> Download PDF
              </a>
            </Button>
          </div>
          <Separator className="mb-4" />
          <div className="terms-html" dangerouslySetInnerHTML={{ __html: doc.content || '' }} />
        </>
      )}
    </div>
  );
}
