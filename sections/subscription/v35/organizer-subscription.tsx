'use client';

/**
 * Payments > Subscription, organizer (Subscription spec v3.5 §10): one window. Options on
 * the left (modules, organizations, contract, renewal mode), the price now and after the
 * change on the right, commissions and terms read-only, billing state with Pay now.
 */
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ChangePreview,
  Contract,
  Module,
  useGetCompanySubscriptionQuery,
  usePayCompanySubscriptionMutation,
  usePreviewCompanySubscriptionMutation,
  useSaveCompanySubscriptionMutation,
} from '@/store/Reducer/company-subscription-api';
import { showError, showSuccess } from '@/utils/toast';
import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import { CONTRACT_LABEL, date, eur, hasTxn, MODULE_LABEL, MODULES, modNames } from './format';
import DownloadContract from './download-contract';
import PriceBreakdown from './price-breakdown';

const Card: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="dark:bg-secondary space-y-3 rounded-2xl bg-white p-5 shadow-sm">
    <h3 className="text-base font-semibold">{title}</h3>
    {children}
  </div>
);

const Row: FC<{ k: ReactNode; v: ReactNode }> = ({ k, v }) => (
  <div className="flex justify-between gap-4 text-sm">
    <span className="text-muted-foreground">{k}</span>
    <span className="text-right tabular-nums">{v}</span>
  </div>
);

const OrganizerSubscription: FC = () => {
  const { data: sub, refetch, isFetching } = useGetCompanySubscriptionQuery({ isAdmin: false });
  const [save, { isLoading: saving }] = useSaveCompanySubscriptionMutation();
  const [preview] = usePreviewCompanySubscriptionMutation();
  const [pay, { isLoading: paying }] = usePayCompanySubscriptionMutation();

  const [modules, setModules] = useState<Module[]>([]);
  const [orgs, setOrgs] = useState('1');
  const [contract, setContract] = useState<Contract>('monthly');
  const [renewalMode, setRenewalMode] = useState<'automatic' | 'manual'>('manual');
  const [quote, setQuote] = useState<ChangePreview | null>(null);
  const [acceptPsa, setAcceptPsa] = useState(false);

  // The form starts from the plan in force at the next charge (a saved change included).
  useEffect(() => {
    if (!sub) return;
    const plan = sub.pendingUpgrade?.plan ? { ...sub.plan, ...sub.pendingUpgrade.plan } : sub.pendingChange || sub.plan;
    setModules(plan.modules);
    setOrgs(String(plan.orgs));
    setContract(plan.contract || sub.plan.contract);
    setRenewalMode(sub.renewalMode);
  }, [sub]);

  const changed = useMemo(() => {
    if (!sub) return false;
    const plan = sub.pendingChange || sub.plan;
    const same = (a: Module[], b: Module[]) => a.length === b.length && a.every((m) => b.includes(m));
    return !same(modules, plan.modules) || Number(orgs) !== plan.orgs || contract !== (plan.contract || sub.plan.contract) || renewalMode !== sub.renewalMode;
  }, [sub, modules, orgs, contract, renewalMode]);

  useEffect(() => {
    if (!sub) return;
    const t = setTimeout(async () => {
      try {
        setQuote(await preview({ isAdmin: false, patch: { modules, orgs: Number(orgs) || 1, contract } }).unwrap());
      } catch {
        setQuote(null);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [sub, modules, orgs, contract, preview]);

  if (!sub) return <p className="text-muted-foreground p-6 text-sm">{isFetching ? 'Loading…' : ''}</p>;

  const toggle = (m: Module, on: boolean) => {
    let next = on ? [...modules, m] : modules.filter((x) => x !== m);
    if (!hasTxn(next)) next = next.filter((x) => x !== 'loyalty');
    setModules(next);
  };

  const startPayment = async () => {
    if (sub.due.kind === 'first' && !acceptPsa) {
      showError('Accept the Partner Service Agreement and the Data Processing Agreement first.');
      return;
    }
    try {
      const res = await pay({ acceptPsa }).unwrap();
      if (res.payment_url) {
        window.location.href = res.payment_url;
        return;
      }
      showSuccess('Subscription active');
      refetch();
    } catch (e) {
      const err = e as { data?: { message?: string } };
      showError(err?.data?.message || 'Could not start the payment');
    }
  };

  const handleSave = async () => {
    if (planChanged && !acceptPsa) {
      showError('Accept the Partner Service Agreement and the Data Processing Agreement first.');
      return;
    }
    try {
      const res = await save({ isAdmin: false, patch: { modules, orgs: Number(orgs) || 1, contract, renewalMode, acceptPsa } }).unwrap();
      // New company (or an ended subscription): the plan is chosen and paid in one step (spec §8).
      const due = res.subscription?.due;
      if (!started && due && due.kind === 'first' && due.amount > 0) {
        const payRes = await pay({ acceptPsa }).unwrap();
        if (payRes.payment_url) {
          window.location.href = payRes.payment_url;
          return;
        }
      }
      if (res.needsPayment) showSuccess('Saved. Pay the upgrade to activate it.');
      else showSuccess(sub.startDate && sub.status === 'Active' ? 'Saved. The change applies from the next charge.' : 'Saved');
      refetch();
    } catch (e) {
      const err = e as { data?: { message?: string } };
      showError(err?.data?.message || 'Could not save');
    }
  };

  const R = sub.effective;
  const started = Boolean(sub.startDate) && sub.status === 'Active';
  const TERM: Record<Contract, number> = { monthly: 1, annual: 12, twoyear: 24 };
  // What the first payment charges for the plan on screen: the first period + the setup fee.
  const firstAmount = quote ? Math.round((quote.afterMonthly * TERM[contract] + quote.setupFeeDue) * 100) / 100 : 0;
  const basePlan = sub.pendingChange || sub.plan;
  const planChanged =
    modules.length !== basePlan.modules.length ||
    !modules.every((m) => basePlan.modules.includes(m)) ||
    Number(orgs) !== basePlan.orgs ||
    contract !== (basePlan.contract || sub.plan.contract);
  const psaBox = (
    <label className="flex items-start gap-2 text-xs">
      <Checkbox checked={acceptPsa} onCheckedChange={(v) => setAcceptPsa(Boolean(v))} />
      <span>
        I accept the{' '}
        <a href="/organizer/legal" target="_blank" rel="noreferrer" className="underline">
          Partner Service Agreement
        </a>{' '}
        and its Data Processing Agreement.
      </span>
    </label>
  );
  const due = sub.due;

  return (
    <section className="space-y-4">
      {sub.billingState === 'past_due' && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          <div className="mr-auto">
            <b>{eur(due.amount)}</b> is due. Pay by <b>{date(sub.graceUntil)}</b>, otherwise the paid modules end and Pleis Base stays.
            {sub.reminderDates.length > 0 && <span className="block text-xs">Reminders: {sub.reminderDates.map((d) => date(d)).join(', ')}</span>}
          </div>
          <Button disabled={paying} onClick={startPayment}>
            Pay now
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Card title="Your plan">
            <div className="space-y-2">
              <Label className="text-xs">Modules</Label>
              <div className="grid gap-2 md:grid-cols-2">
                {MODULES.map((m) => {
                  const disabled = m === 'loyalty' && !hasTxn(modules);
                  const price = m === 'ticketing' ? 0 : R.prices[m];
                  return (
                    <label key={m} className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${disabled ? 'opacity-50' : ''}`}>
                      <Checkbox checked={modules.includes(m)} disabled={disabled} onCheckedChange={(v) => toggle(m, Boolean(v))} />
                      <span className="mr-auto font-medium">{MODULE_LABEL[m]}</span>
                      <span className="text-muted-foreground tabular-nums">{m === 'ticketing' ? 'No monthly fee' : `${eur(price)} / month`}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1">
                <Label className="text-xs">Number of organizations</Label>
                <Input type="number" min={1} value={orgs} onChange={(e) => setOrgs(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Contract</Label>
                <select className="h-9 w-full rounded-md border bg-transparent px-2 text-sm" value={contract} onChange={(e) => setContract(e.target.value as Contract)}>
                  {(Object.keys(CONTRACT_LABEL) as Contract[]).map((c) => (
                    <option key={c} value={c}>{CONTRACT_LABEL[c]}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Renewal</Label>
                <select className="h-9 w-full rounded-md border bg-transparent px-2 text-sm" value={renewalMode} onChange={(e) => setRenewalMode(e.target.value as 'automatic' | 'manual')}>
                  <option value="automatic">Automatic</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
            </div>
          </Card>

          <Card title="Commissions and terms">
            <Row k="Ordering" v={`${R.comm.ordering} % per order`} />
            <Row k="Reservations" v={`${R.comm.reservations} % of the minimum spend, min ${eur(R.resFloor)}, max ${eur(R.resCap)}`} />
            <Row k="Ticketing" v={`${R.comm.ticketing} % per ticket`} />
            <Row k="Ticketing service fee, paid by the buyer" v={`${R.svc.rate} % + ${eur(R.svc.fix)}`} />
            <Row
              k={
                <>
                  Processing fee
                  <span className="block text-xs">Only on what Pleis collects; also charged on a refund you cause.</span>
                </>
              }
              v={`${R.comm.proc} %`}
            />
            <Row
              k={
                <>
                  Free allowance
                  <span className="block text-xs">Per calendar month, without commission; the processing fee is still charged.</span>
                </>
              }
              v={`${R.allow.res} reservations · ${R.allow.ord} orders`}
            />
            <Row k="Billing setup fee" v={sub.price.billingSetupPaidAt ? `${eur(R.prices.billing)} · paid ${date(sub.price.billingSetupPaidAt)}` : eur(R.prices.billing)} />
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Price">
            <PriceBreakdown price={sub.price} showSetup={false} />
            {quote && changed && (
              <div className="space-y-1 rounded-lg border p-3 text-sm">
                <Row k="Now" v={`${eur(quote.nowMonthly)} / month`} />
                <Row k="After this change" v={<b>{`${eur(quote.afterMonthly)} / month`}</b>} />
                <Row
                  k="Charged"
                  v={
                    quote.whenCharged === 'now'
                      ? `${eur(quote.quote.dueNow)} now · ${quote.quote.monthsLeft} months`
                      : quote.whenCharged === 'next_due'
                        ? `from ${date(quote.nextDueAt)}`
                        : 'with the first payment'
                  }
                />
                {quote.setupFeeDue > 0 && <Row k="Billing setup fee (one-time)" v={eur(quote.setupFeeDue)} />}
              </div>
            )}
            {sub.pendingChange && !changed && (
              <p className="text-sm">
                From {date(sub.nextDueAt)}: {modNames(sub.pendingChange.modules)} · {eur(sub.pendingChangeMonthly)} / month
              </p>
            )}
            {planChanged && psaBox}
            <Button className="w-full" disabled={!changed || saving || paying} onClick={handleSave}>
              {saving || paying ? 'Opening payment…' : !started && planChanged ? (firstAmount > 0 ? `Pay ${eur(firstAmount)}` : 'Activate') : 'Save changes'}
            </Button>
          </Card>

          <Card title="Billing">
            <Row k="Status" v={sub.status === 'Active' ? (sub.billingState === 'past_due' ? 'Past due' : 'Active') : 'Ended'} />
            {started && <Row k="Current period" v={`${date(sub.currentPeriodStart)} – ${date(sub.nextDueAt)}`} />}
            {started && <Row k="Next due" v={`${date(sub.nextDueAt)} · ${eur(sub.price.period)}`} />}
            {sub.startDate && <Row k="Customer since" v={date(sub.startDate)} />}
            {sub.contractNumber && <Row k="Contract" v={sub.contractNumber} />}
            {sub.contractNumber && (
              <div className="pt-1">
                <DownloadContract />
              </div>
            )}
            {due.kind !== 'none' && due.amount > 0 && sub.billingState !== 'past_due' && (
              <div className="space-y-1 rounded-lg border p-3">
                {due.lines.map((l) => (
                  <Row key={l.label} k={l.label} v={eur(l.amount)} />
                ))}
                {due.kind === 'first' && <div className="pt-2">{psaBox}</div>}
                <Button className="mt-2 w-full" disabled={paying || changed} onClick={startPayment}>
                  {paying ? 'Opening payment…' : `Pay ${eur(due.amount)}`}
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
};

export default OrganizerSubscription;
