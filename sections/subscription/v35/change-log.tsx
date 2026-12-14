'use client';

/** Subscription change log (Subscription spec v3.5 §2.1): who changed what, the price before and after, from when. */
import { useGetSubscriptionChangeLogQuery } from '@/store/Reducer/company-subscription-api';
import { FC, useState } from 'react';
import { date, eur } from './format';

const TYPE_LABEL: Record<string, string> = {
  modules: 'Modules',
  orgs: 'Organizations',
  contract: 'Contract',
  renewal: 'Renewal mode',
  rates: 'Rates',
  prices: 'Module prices',
  lowered_price: 'Final amount',
  status: 'Status',
  start_date: 'Start date',
  payment: 'Payment',
  grace: 'Grace period',
};
const ROLE_LABEL: Record<string, string> = { superadmin: 'Pleis admin', organizer: 'Organizer', manager: 'Manager', system: 'System' };

const ChangeLog: FC<{ companyId: string }> = ({ companyId }) => {
  const [open, setOpen] = useState(false);
  const { data, isFetching } = useGetSubscriptionChangeLogQuery({ companyId }, { skip: !open });
  const rows = data?.rows || [];
  return (
    <div className="rounded-lg border">
      <button type="button" className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold" onClick={() => setOpen((o) => !o)}>
        History
        <span className="text-muted-foreground text-xs">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div className="max-h-72 overflow-y-auto border-t">
          {isFetching && <p className="text-muted-foreground px-4 py-3 text-sm">Loading…</p>}
          {!isFetching && !rows.length && <p className="text-muted-foreground px-4 py-3 text-sm">No changes yet.</p>}
          {rows.map((r) => (
            <div key={r._id} className="border-b px-4 py-2 text-sm last:border-b-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{r.changeTypes.map((t) => TYPE_LABEL[t] || t).join(', ') || 'Change'}</span>
                <span className="text-muted-foreground text-xs">
                  {new Date(r.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="text-muted-foreground text-xs">
                {ROLE_LABEL[r.actor?.role] || r.actor?.role}
                {r.actor?.name ? ` · ${r.actor.name}` : ''}
                {r.monthlyBefore != null && r.monthlyAfter != null && r.monthlyBefore !== r.monthlyAfter
                  ? ` · ${eur(r.monthlyBefore)} → ${eur(r.monthlyAfter)} / month`
                  : ''}
                {r.effectiveFrom ? ` · from ${date(r.effectiveFrom)}` : ''}
                {r.orderNumber ? ` · payment ${r.orderNumber}` : ''}
              </div>
              {r.reason && <div className="text-xs">Reason: {r.reason}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChangeLog;
