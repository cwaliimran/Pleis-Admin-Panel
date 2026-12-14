import { Button } from '@/components/ui/button';
import { FC, ReactNode } from 'react';
import { TicketDocument } from '../../types/types';

export const SectionHeading: FC<{ title: string }> = ({ title }) => (
  <h3 className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-wider uppercase">{title}</h3>
);

export const InfoLine: FC<{ label: string; value?: ReactNode }> = ({ label, value }) => {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-start gap-2 py-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium break-words">{value}</span>
    </div>
  );
};

export const DocumentCard: FC<{ document: TicketDocument; onView: () => void; onDownload: () => void }> = ({ document, onView, onDownload }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg border p-2.5">
    <div className="flex items-center gap-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-gray-100 text-[10px] font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
        {document.code}
      </div>
      <div>
        <p className="text-xs font-medium">{document.label}</p>
        <p className="text-muted-foreground text-[11px]">{document.subtitle}</p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <Button variant="outline" size="sm" className="h-7 px-2 text-[11px]" aria-label={`View ${document.label}`} onClick={onView}>
        View
      </Button>
      <Button variant="outline" size="sm" className="h-7 px-2 text-[11px]" aria-label={`Download ${document.label}`} onClick={onDownload}>
        Download
      </Button>
    </div>
  </div>
);
