import { FC, ReactNode } from 'react';

export const SectionHeading: FC<{ title: string; note?: string }> = ({ title, note }) => (
  <h3 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-[11px] font-semibold tracking-wider uppercase">
    <span className="text-muted-foreground">{title}</span>
    {note && <span className="text-muted-foreground/80 font-medium normal-case tracking-normal">{note}</span>}
  </h3>
);

export const InfoLine: FC<{ label: ReactNode; value?: ReactNode }> = ({ label, value }) => {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-start gap-2 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium break-words">{value}</span>
    </div>
  );
};
