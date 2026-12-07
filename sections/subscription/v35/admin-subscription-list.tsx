'use client';

/** Manage Subscriptions (Subscription spec v3.5 §3, §11): every organizer company, Base included. */
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGetCompanySubscriptionsQuery } from '@/store/Reducer/company-subscription-api';
import { Pencil } from 'lucide-react';
import { FC, useState } from 'react';
import EditSubscriptionModal from './edit-subscription-modal';
import { CONTRACT_LABEL, date, eur, modNames, MODULE_LABEL, MODULES } from './format';

const SELECT = 'h-9 rounded-md border bg-transparent px-2 text-sm';

const AdminSubscriptionList: FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [billingState, setBillingState] = useState('');
  const [contract, setContract] = useState('');
  const [module, setModule] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const { data, isFetching, refetch } = useGetCompanySubscriptionsQuery({
    page,
    limit: 20,
    search: search || undefined,
    status: status || undefined,
    billingState: billingState || undefined,
    contract: contract || undefined,
    module: module || undefined,
  });
  const items = data?.items || [];

  return (
    <div className="dark:bg-secondary rounded-2xl bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-lg font-semibold">Subscription List</h2>
        <Input placeholder="Search company" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-56" />
        <select className={SELECT} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <select className={SELECT} value={billingState} onChange={(e) => { setBillingState(e.target.value); setPage(1); }}>
          <option value="">All billing states</option>
          <option value="current">Current</option>
          <option value="past_due">Past due</option>
        </select>
        <select className={SELECT} value={contract} onChange={(e) => { setContract(e.target.value); setPage(1); }}>
          <option value="">All contracts</option>
          {Object.entries(CONTRACT_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select className={SELECT} value={module} onChange={(e) => { setModule(e.target.value); setPage(1); }}>
          <option value="">All modules</option>
          {MODULES.map((m) => (
            <option key={m} value={m}>{MODULE_LABEL[m]}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-muted-foreground border-b text-left text-xs">
            <tr>
              {['Company', 'Contract holder', 'Modules', 'Orgs', 'Contract', 'Start', 'Next due', 'Renewal', 'Billing state', 'Monthly', 'Status', ''].map((h) => (
                <th key={h} className="px-2 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id} className="hover:bg-muted/50 border-b">
                <td className="px-2 py-2 font-medium">{s.company}</td>
                <td className="px-2 py-2">{s.contractHolder}</td>
                <td className="px-2 py-2">{modNames(s.plan.modules)}</td>
                <td className="px-2 py-2 tabular-nums">{s.plan.orgs}</td>
                <td className="px-2 py-2">{CONTRACT_LABEL[s.plan.contract]}</td>
                <td className="px-2 py-2">{date(s.startDate)}</td>
                <td className="px-2 py-2">{date(s.nextDueAt)}</td>
                <td className="px-2 py-2">{s.renewalMode === 'automatic' ? 'Automatic' : 'Manual'}</td>
                <td className="px-2 py-2">
                  <span className={s.billingState === 'past_due' ? 'font-medium text-red-600' : ''}>{s.billingState === 'past_due' ? 'Past due' : 'Current'}</span>
                </td>
                <td className="px-2 py-2 tabular-nums">
                  {eur(s.price.monthly)}
                  {s.price.loweredPct > 0 && <span className="text-muted-foreground ml-1 text-xs">(−{s.price.loweredPct} %)</span>}
                </td>
                <td className="px-2 py-2">{s.status}</td>
                <td className="px-2 py-2">
                  <Button variant="ghost" size="icon" className="size-8" aria-label={`Edit ${s.company}`} onClick={() => setEditing(s.companyId)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={12} className="text-muted-foreground px-2 py-8 text-center">
                  {isFetching ? 'Loading…' : 'No subscriptions'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 text-sm">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>‹ Previous</Button>
        <span className="tabular-nums">{page} / {data?.meta.totalPages || 1}</span>
        <Button variant="outline" size="sm" disabled={page >= (data?.meta.totalPages || 1)} onClick={() => setPage((p) => p + 1)}>Next ›</Button>
      </div>

      <EditSubscriptionModal open={Boolean(editing)} companyId={editing} onClose={() => setEditing(null)} onSaved={() => refetch()} />
    </div>
  );
};

export default AdminSubscriptionList;
