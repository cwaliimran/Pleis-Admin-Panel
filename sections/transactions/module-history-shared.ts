import { CurrentUrl } from '@/constant/constant';
import { showError, showSuccess } from '@/utils/toast';

/**
 * Shared by the module pages (Ordering, Reservations, Ticketing, Subscription
 * history) that read GET /admin|organizer/module-history/:module.
 */

/** datetime-local value for a Date, in the browser's time zone. */
export const toLocalInput = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** Default From: the start of the day 29 days ago (the last 30 days; To left open). */
export const defaultFromInput = () => {
  const date = new Date();
  date.setDate(date.getDate() - 29);
  date.setHours(0, 0, 0, 0);
  return toLocalInput(date);
};

/** datetime-local value → ISO; `end` includes the whole minute. */
export const localToIso = (value: string, end = false): string | undefined => {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  if (end) date.setSeconds(59, 999);
  return date.toISOString();
};

/** Query parameters of a module page. Filter-panel values travel as one JSON parameter. */
export const buildModuleQuery = ({
  dateBasis,
  fromDate,
  toDate,
  search,
  filters,
  latestStateOnly,
}: {
  dateBasis?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  filters?: object;
  latestStateOnly?: boolean;
}): Record<string, string> => {
  const params: Record<string, string | undefined> = {
    dateBasis,
    from: fromDate ? localToIso(fromDate) : undefined,
    to: toDate ? localToIso(toDate, true) : undefined,
    search: search?.trim() || undefined,
    filters: filters ? JSON.stringify(filters) : undefined,
    latestStateOnly: latestStateOnly === undefined ? undefined : String(latestStateOnly),
  };
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== '')) as Record<string, string>;
};

const authedFetch = (token: string | undefined, path: string) => {
  const base = (CurrentUrl || '').replace(/\/+$/, '');
  return fetch(`${base}/${path.replace(/^\/+/, '')}`, { headers: { Authorization: `Bearer ${token}` } });
};

/** Downloads the server CSV of the current filters. */
export const downloadModuleCsv = async (token: string | undefined, path: string, params: Record<string, string>, filename: string) => {
  try {
    const response = await authedFetch(token, `${path}?${new URLSearchParams(params).toString()}`);
    if (!response.ok) throw new Error('export_failed');
    const url = window.URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
    showSuccess('CSV exported');
  } catch {
    showError('Could not export the CSV');
  }
};

export interface FiscalDocumentRef {
  label: string;
  /** BillkoInvoice id → invoice PDF */
  id?: string;
  /** Payment confirmation number → confirmation PDF */
  number?: string | null;
}

/** View / Download a payment confirmation or invoice PDF (the endpoints need the Bearer token). */
export const openFiscalDocument = async (token: string | undefined, isOrganizer: boolean, document: FiscalDocumentRef, mode: 'view' | 'download') => {
  const prefix = isOrganizer ? 'organizer' : 'admin';
  const path = document.id
    ? `${prefix}/fiscal-documents/invoices/${encodeURIComponent(document.id)}`
    : document.number
      ? `${prefix}/fiscal-documents/confirmations/${encodeURIComponent(document.number)}?format=download`
      : null;
  if (!path) {
    showError(`${document.label} is not available yet`);
    return;
  }
  // Opened before the await so the browser does not block it as a pop-up.
  const tab = mode === 'view' ? window.open('', '_blank') : null;
  try {
    const response = await authedFetch(token, path);
    const type = response.headers.get('content-type') || '';
    if (!response.ok || !type.includes('pdf')) throw new Error('not_pdf');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
    if (tab) {
      tab.location.href = url;
    } else {
      const link = window.document.createElement('a');
      link.href = url;
      link.download = `${document.number || document.label}.pdf`;
      window.document.body.appendChild(link);
      link.click();
      link.remove();
    }
    setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
  } catch {
    tab?.close();
    showError(`Could not open ${document.label}`);
  }
};

/** Replaces a filter field's options with the scope's live values (keeps a leading "Any"). */
export const withFacetOptions = <S extends { fields: F[] }, F extends { id: string; type: string; options?: { value: string; label: string }[] }>(
  sections: S[],
  facets?: Record<string, { value: string; label: string }[] | undefined>
): S[] => {
  if (!facets) return sections;
  return sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => {
      const live = facets[field.id];
      if (!live) return field;
      const options = field.type === 'select' ? [{ value: 'any', label: 'Any' }, ...live] : live;
      return { ...field, options };
    }),
  }));
};
