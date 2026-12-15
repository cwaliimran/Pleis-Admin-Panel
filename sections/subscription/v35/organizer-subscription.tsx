'use client';

/**
 * Payments > Subscription, organizer (Subscription spec v3.5 §10; pleis_subscription_prototype_v3_5,
 * Organizer view): one window. Options on the left (modules, organizations, contract, renewal),
 * the price of the plan on screen and the billing state on the right, commissions and terms read-only.
 * New company / ended subscription → "Your price" with Due now and Pay and activate;
 * running subscription → price now against after this change, Save or the term upgrade payment.
 */
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  ChangePreview,
  Contract,
  Module,
  SubscriptionView,
  useGetCompanySubscriptionQuery,
  usePayCompanySubscriptionMutation,
  usePreviewCompanySubscriptionMutation,
  useSaveCompanySubscriptionMutation,
} from '@/store/Reducer/company-subscription-api';
import { cn } from '@/lib/utils';
import { showError, showSuccess } from '@/utils/toast';
import Link from 'next/link';
import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import DownloadContract from './download-contract';
import { CONTRACT_LABEL, date, eur, hasTxn, MODULE_LABEL, MODULES, pct } from './format';

type Renewal = 'automatic' | 'manual';
type Effective = SubscriptionView['effective'];

const TERM: Record<Contract, number> = { monthly: 1, annual: 12, twoyear: 24 };
const MOD_INFO: Record<Module, string> = {
  ordering: 'In-app ordering',
  reservations: 'Bookings & min-spend',
  ticketing: 'No monthly fee',
  loyalty: 'Cross-module guest points',
};
const r2 = (n: number) => Math.round(n * 100) / 100;
const dayMonth = (v: string) => new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const addDays = (v: string, n: number) => new Date(new Date(v).getTime() + n * 86400000).toISOString();
const sameMods = (a: Module[], b: Module[]) => a.length === b.length && a.every((m) => b.includes(m));

function commText(R: Effective, m: Module) {
  if (m === 'ordering') return `${pct(R.comm.ordering)} commission per order`;
  if (m === 'reservations')
    return `${pct(R.comm.reservations)} of the minimum spend${R.resFloor ? `, min ${eur(R.resFloor)}` : ''}${R.resCap ? `, max ${eur(R.resCap)}` : ''}`;
  if (m === 'ticketing') return `${pct(R.comm.ticketing)} per ticket · buyer service fee ${pct(R.svc.rate)} + ${eur(R.svc.fix)}`;
  return 'No commission';
}

/* ---------- building blocks (prototype .card / .upper / .brow / .kv) ---------- */

const Card: FC<{ title: string; children: ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={cn('dark:bg-secondary rounded-2xl border bg-white p-5 shadow-sm md:px-6', className)}>
    <div className="text-muted-foreground mb-3 text-[11px] font-bold tracking-widest uppercase">{title}</div>
    {children}
  </div>
);

const BRow: FC<{ k: ReactNode; v: ReactNode; disc?: boolean; total?: boolean }> = ({ k, v, disc, total }) => (
  <div
    className={cn(
      'flex justify-between gap-3 py-1.5 text-sm',
      disc && 'text-emerald-600 dark:text-emerald-400',
      total && 'mt-1.5 border-t pt-3 text-base font-bold'
    )}
  >
    <span className={cn(!disc && !total && 'text-muted-foreground')}>{k}</span>
    <span className="text-right tabular-nums">{v}</span>
  </div>
);

const KV: FC<{ rows: [ReactNode, ReactNode][] }> = ({ rows }) => (
  <div className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 text-sm">
    {rows.map(([k, v], i) => (
      <div key={i} className="contents">
        <div className="text-muted-foreground">{k}</div>
        <div className="text-right font-semibold">{v}</div>
      </div>
    ))}
  </div>
);

const Tile: FC<{ on: boolean; onClick: () => void; title: ReactNode; desc: string }> = ({ on, onClick, title, desc }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'rounded-xl border px-3.5 py-3 text-left transition-colors',
      on ? 'border-primary bg-primary/5 dark:border-blue-500/60 dark:bg-blue-500/10' : 'hover:border-muted-foreground/40'
    )}
  >
    <div className="text-sm font-bold">{title}</div>
    <div className="text-muted-foreground mt-0.5 text-xs">{desc}</div>
  </button>
);

/** §6 breakdown down to the monthly price, with the lowered price line (prototype breakdown()). */
const Breakdown: FC<{ price: SubscriptionView['price'] }> = ({ price }) => {
  const monthlyCount = price.modules?.length ?? 0;
  return (
    <div>
      <BRow k="Pleis Base" v={eur(0)} />
      {monthlyCount > 0 && (
        <>
          <BRow k={`Modules (${monthlyCount} monthly)`} v={eur(price.base)} />
          {price.bundlePct > 0 && <BRow disc k={`Bundle discount (−${pct(price.bundlePct)})`} v={`−${eur(r2(price.base - price.afterBundle))}`} />}
          {price.orgs > 1 && <BRow k={`Per organization (${pct(price.perOrgPct)}) × ${price.orgs}`} v={eur(price.total)} />}
          {price.termPct > 0 && <BRow disc k={`Term discount (−${pct(price.termPct)})`} v={`−${eur(price.termDiscount)}`} />}
        </>
      )}
      {price.loweredPct > 0 && <BRow disc k={`Lowered price (−${pct(price.loweredPct)})`} v={`−${eur(r2(price.calculated - price.monthly))}`} />}
      <BRow total k="Monthly price" v={`${eur(price.monthly)} / mo`} />
    </div>
  );
};

const OrganizerSubscription: FC = () => {
  const { data: sub, refetch, isFetching } = useGetCompanySubscriptionQuery({ isAdmin: false });
  const [save, { isLoading: saving }] = useSaveCompanySubscriptionMutation();
  const [preview] = usePreviewCompanySubscriptionMutation();
  const [pay, { isLoading: paying }] = usePayCompanySubscriptionMutation();

  const [modules, setModules] = useState<Module[]>([]);
  const [orgs, setOrgs] = useState(1);
  const [contract, setContract] = useState<Contract>('monthly');
  const [renewal, setRenewal] = useState<Renewal>('manual');
  const [quote, setQuote] = useState<ChangePreview | null>(null);
  const [acceptPsa, setAcceptPsa] = useState(false);

  // The plan in force at the next charge (a saved change or an unpaid upgrade included).
  const basePlan = useMemo(() => {
    if (!sub) return null;
    if (sub.pendingUpgrade?.plan) return { ...sub.plan, ...sub.pendingUpgrade.plan };
    return { ...sub.plan, ...(sub.pendingChange || {}) };
  }, [sub]);

  useEffect(() => {
    if (!sub || !basePlan) return;
    setModules(basePlan.modules);
    setOrgs(basePlan.orgs);
    setContract(basePlan.contract || sub.plan.contract);
    setRenewal(sub.renewalMode);
    setAcceptPsa(false);
  }, [sub, basePlan]);

  useEffect(() => {
    if (!sub) return;
    const t = setTimeout(async () => {
      try {
        setQuote(await preview({ isAdmin: false, patch: { modules, orgs, contract } }).unwrap());
      } catch {
        setQuote(null);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [sub, modules, orgs, contract, preview]);

  if (!sub || !basePlan) return <p className="text-muted-foreground p-6 text-sm">{isFetching ? 'Loading…' : ''}</p>;

  const R = sub.effective;
  const busy = saving || paying;
  // A plan is running: paid at least once, active, with modules. Otherwise this is "choose a plan".
  const hasPlan = Boolean(sub.startDate) && sub.status === 'Active' && sub.plan.modules.length > 0;
  const planChanged = !sameMods(modules, basePlan.modules) || orgs !== basePlan.orgs || contract !== (basePlan.contract || sub.plan.contract);
  const changed = planChanged || renewal !== sub.renewalMode;
  const price = quote?.price ?? sub.price;
  const txn = hasTxn(modules);

  const toggle = (m: Module) => {
    if (m === 'loyalty' && !txn) return;
    let next = modules.includes(m) ? modules.filter((x) => x !== m) : [...modules, m];
    if (!hasTxn(next)) next = next.filter((x) => x !== 'loyalty');
    setModules(next);
  };

  const errMsg = (e: unknown, fallback: string) => (e as { data?: { message?: string } })?.data?.message || fallback;
  const goPay = async (body: { acceptPsa?: boolean }) => {
    const res = await pay(body).unwrap();
    if (res.payment_url) {
      window.location.href = res.payment_url;
      return true;
    }
    return false;
  };
  const needPsa = () => {
    if (acceptPsa) return false;
    showError('Accept the Partner Service Agreement and the Data Processing Agreement first.');
    return true;
  };
  // Only the renewal mode moved: send just that, so the plan (and its PSA acceptance) is left alone.
  const patch = () => (planChanged ? { modules, orgs, contract, renewalMode: renewal, acceptPsa } : { renewalMode: renewal });

  /* new company / ended: save the plan on screen, then pay the first period (+ setup fee) */
  const payNew = async () => {
    if (needPsa()) return;
    try {
      if (changed) await save({ isAdmin: false, patch: patch() }).unwrap();
      if (await goPay({ acceptPsa })) return;
      showSuccess('Payment approved. Your plan is active.');
      refetch();
    } catch (e) {
      showError(errMsg(e, 'Could not start the payment'));
    }
  };

  /* running plan: monthly / downgrade → saved for the next charge; term upgrade → paid now */
  const saveChange = async () => {
    if (planChanged && needPsa()) return;
    try {
      const res = await save({ isAdmin: false, patch: patch() }).unwrap();
      if (res.needsPayment) {
        if (await goPay({})) return;
        showSuccess('Payment approved. The upgrade is active.');
      } else {
        showSuccess(sub.nextDueAt ? `Saved. It applies on ${date(sub.nextDueAt)}, with your next payment.` : 'Saved.');
      }
      refetch();
    } catch (e) {
      showError(errMsg(e, 'Could not save'));
    }
  };

  const payDue = async () => {
    try {
      if (await goPay({})) return;
      showSuccess('Payment approved. Thank you.');
      refetch();
    } catch (e) {
      showError(errMsg(e, 'Could not start the payment'));
    }
  };

  /* ---------- banner (prototype renderBanner) ---------- */
  const isDue = hasPlan && (sub.billingState === 'past_due' || sub.due.kind === 'renewal');
  const graceUntil = sub.graceUntil || (sub.nextDueAt ? addDays(sub.nextDueAt, 10) : null);
  const reminders = sub.reminderDates.length ? sub.reminderDates : sub.nextDueAt ? [1, 5, 9].map((d) => addDays(sub.nextDueAt as string, d)) : [];
  let banner: ReactNode = null;
  if (sub.status === 'Inactive' && sub.ended?.unpaid) {
    banner = (
      <div className="rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm">
        Your subscription ended on <b>{date(sub.ended.at)}</b> because it was not paid within 10 days. You are on <b>Pleis Base</b>, which stays free.
        Choose a plan to subscribe again.
      </div>
    );
  } else if (!hasPlan) {
    banner = (
      <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm">
        You are on <b>Pleis Base</b> (free). Choose modules to get started.
      </div>
    );
  } else if (isDue) {
    const declined = sub.billingState === 'past_due' && sub.renewalMode === 'automatic';
    banner = (
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm">
        <div className="min-w-60 flex-1">
          {declined ? (
            <>
              <b>The card was declined</b> on {date(sub.nextDueAt)}.
            </>
          ) : (
            <>
              <b>Your period is unpaid</b> since {date(sub.nextDueAt)}.
            </>
          )}{' '}
          Pay <b>{eur(sub.due.amount)}</b> by <b>{date(graceUntil)}</b>, otherwise the subscription ends and you stay on Pleis Base.
          {reminders.length === 3 && (
            <div className="text-muted-foreground mt-1 text-xs">
              Reminder emails go to the contract holder on {dayMonth(reminders[0])}, {dayMonth(reminders[1])} and {dayMonth(reminders[2])}.
            </div>
          )}
        </div>
        <Button size="sm" disabled={busy} onClick={payDue}>
          Pay now
        </Button>
      </div>
    );
  }

  /* ---------- left: the options ---------- */
  const multiOrg = sub.tiers?.multiOrg ?? [];
  const termDisc = sub.tiers?.termDiscount ?? 0;
  const left = (
    <div className="space-y-4">
      <Card title="Modules">
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-dashed border-blue-500/40 bg-blue-500/5 px-4 py-3">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-500/20 font-extrabold text-blue-600 dark:text-blue-300">B</div>
          <div>
            <div className="text-sm font-bold">Pleis Base · included</div>
            <div className="text-muted-foreground text-xs">Presence &amp; discovery · Users · Menu · Analytics Lite</div>
          </div>
          <div className="ml-auto font-bold">
            €0<span className="text-muted-foreground font-medium">/mo</span>
          </div>
        </div>
        <div className="space-y-2.5">
          {MODULES.map((m) => {
            const dis = m === 'loyalty' && !txn;
            const on = modules.includes(m);
            return (
              <label
                key={m}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors',
                  on && 'border-primary bg-primary/5 dark:border-blue-500/60 dark:bg-blue-500/10',
                  dis && 'cursor-not-allowed opacity-45'
                )}
              >
                <Checkbox checked={on} disabled={dis} onCheckedChange={() => toggle(m)} />
                <div className="min-w-0">
                  <div className="text-sm font-bold">{MODULE_LABEL[m]}</div>
                  <div className="text-muted-foreground mt-0.5 text-xs">
                    {MOD_INFO[m]} · {commText(R, m)}
                  </div>
                </div>
                <div className="ml-auto text-sm font-bold whitespace-nowrap tabular-nums">
                  {eur(m === 'ticketing' ? 0 : R.prices[m as 'ordering' | 'reservations' | 'loyalty'])}/mo
                </div>
              </label>
            );
          })}
        </div>
      </Card>

      <Card title="Organizations">
        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex items-center overflow-hidden rounded-xl border">
            <button type="button" className="hover:bg-muted h-9 w-10 text-lg" onClick={() => setOrgs((n) => Math.max(1, n - 1))}>
              −
            </button>
            <span className="min-w-12 text-center font-bold tabular-nums">{orgs}</span>
            <button type="button" className="hover:bg-muted h-9 w-10 text-lg" onClick={() => setOrgs((n) => n + 1)}>
              +
            </button>
          </div>
          {multiOrg.length > 0 && (
            <div className="text-muted-foreground min-w-52 flex-1 text-sm">
              Price per organization: {multiOrg.join(' / ')} % for 1 to {multiOrg.length}+.
            </div>
          )}
        </div>
      </Card>

      <Card title="Contract">
        <div className="grid gap-2.5 sm:grid-cols-3">
          {(
            [
              ['monthly', 'billed monthly'],
              ['annual', 'billed yearly'],
              ['twoyear', 'billed every 2 years'],
            ] as [Contract, string][]
          ).map(([k, d]) => (
            <Tile
              key={k}
              on={contract === k}
              onClick={() => setContract(k)}
              desc={d}
              title={
                <>
                  {CONTRACT_LABEL[k]}{' '}
                  {k !== 'monthly' && termDisc > 0 && <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">−{pct(termDisc)}</span>}
                </>
              }
            />
          ))}
        </div>
      </Card>

      <Card title="Renewal">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Tile on={renewal === 'automatic'} onClick={() => setRenewal('automatic')} title="Automatic" desc="Charged to your card on every due date" />
          <Tile on={renewal === 'manual'} onClick={() => setRenewal('manual')} title="Manual" desc="You pay again with Pay now" />
        </div>
        <div className="text-muted-foreground mt-3 text-xs">
          {renewal === 'automatic'
            ? sub.cardLabel
              ? `Card: ${sub.cardLabel}`
              : 'Your card is saved with the next payment.'
            : 'No card is stored. Switching to Manual erases a stored card.'}
        </div>
      </Card>
    </div>
  );

  /* ---------- right: price, billing, rates ---------- */
  const psaBox = (
    <label className="mt-4 flex items-start gap-2 text-xs">
      <Checkbox checked={acceptPsa} onCheckedChange={(v) => setAcceptPsa(Boolean(v))} className="mt-0.5" />
      <span>
        I accept the{' '}
        <a href="/organizer/legal" target="_blank" rel="noreferrer" className="underline">
          Partner Service Agreement
        </a>{' '}
        and its Data Processing Agreement.
      </span>
    </label>
  );

  let priceCard: ReactNode;
  if (!hasPlan) {
    const m = TERM[contract];
    const setup = quote?.setupFeeDue ?? 0;
    const total = r2(price.period + setup);
    priceCard = (
      <Card title="Your price">
        <Breakdown price={price} />
        <BRow k={`First period (${m} month${m > 1 ? 's' : ''})`} v={eur(price.period)} />
        {setup > 0 && <BRow k="Billing setup (one-time)" v={eur(setup)} />}
        <BRow total k="Due now" v={eur(total)} />
        {modules.length > 0 && psaBox}
        <Button className="mt-4 w-full" disabled={!modules.length || busy || !quote} onClick={payNew}>
          {busy ? 'Opening payment…' : !modules.length ? 'Choose a module' : total > 0 ? `Pay ${eur(total)} and activate` : 'Activate'}
        </Button>
      </Card>
    );
  } else {
    const q = quote?.quote;
    const upgradeNow = quote?.whenCharged === 'now' && q;
    priceCard = (
      <Card title="Your price">
        <Breakdown price={price} />
        <div className="mt-3.5">
          <KV
            rows={[
              ['Price now', `${eur(quote?.nowMonthly ?? sub.price.monthly)} / mo`],
              ['After this change', `${eur(quote?.afterMonthly ?? sub.price.monthly)} / mo`],
            ]}
          />
        </div>
        {changed ? (
          upgradeNow ? (
            <>
              <div className="mt-2.5">
                <BRow k={`Upgrade · ${q.monthsLeft} months`} v={eur(q.upCharge)} />
                {q.setupFee > 0 && <BRow k="Billing setup (one-time)" v={eur(q.setupFee)} />}
                <BRow total k="Due now" v={eur(q.dueNow)} />
              </div>
              {planChanged && psaBox}
              <Button className="mt-4 w-full" disabled={busy} onClick={saveChange}>
                {busy ? 'Opening payment…' : `Pay ${eur(q.dueNow)} and activate`}
              </Button>
            </>
          ) : (
            <>
              {planChanged && psaBox}
              <Button className="mt-4 w-full" disabled={busy} onClick={saveChange}>
                Save
              </Button>
            </>
          )
        ) : (
          <Button className="mt-4 w-full" disabled>
            No changes
          </Button>
        )}
        {price.loweredPct > 0 && (
          <div className="text-muted-foreground mt-3 text-xs">
            Your lowered price is <b>−{pct(price.loweredPct)}</b> on the whole plan. Anything you add carries the same discount.
          </div>
        )}
      </Card>
    );
  }

  let billingCard: ReactNode = null;
  if (hasPlan) {
    const pending = sub.pendingChange;
    const renewalAmount =
      pending && sub.pendingChangeMonthly != null ? r2(sub.pendingChangeMonthly * TERM[pending.contract || sub.plan.contract]) : sub.price.period;
    billingCard = (
      <Card title={isDue ? 'Payment due' : 'Next payment'}>
        <div className={cn('text-3xl leading-tight font-bold', isDue && 'text-red-500 dark:text-red-400')}>
          {isDue ? eur(sub.due.amount) : date(sub.nextDueAt)}
        </div>
        {isDue ? (
          <>
            <div className="text-muted-foreground mt-1.5 text-sm">
              Due {date(sub.nextDueAt)} · pay by {date(graceUntil)}
            </div>
            <Button className="mt-3.5 w-full" disabled={busy} onClick={payDue}>
              Pay now
            </Button>
          </>
        ) : (
          <>
            <div className="mt-1 font-bold">{eur(renewalAmount)}</div>
            <div className="text-muted-foreground mt-1.5 text-sm">
              {sub.renewalMode === 'automatic' && sub.cardLabel ? `Charged automatically to ${sub.cardLabel}.` : 'Pay now appears on the due date.'}
            </div>
          </>
        )}
        {sub.due.kind === 'upgrade' && sub.due.amount > 0 && (
          <div className="mt-3.5 rounded-xl border p-3">
            {sub.due.lines.map((l) => (
              <BRow key={l.label} k={l.label} v={eur(l.amount)} />
            ))}
            <Button className="mt-2 w-full" disabled={busy} onClick={payDue}>
              {`Pay ${eur(sub.due.amount)}`}
            </Button>
          </div>
        )}
        <div className="mt-3.5">
          <KV
            rows={[
              ['Current period', `${date(sub.currentPeriodStart)} – ${date(sub.nextDueAt)}`],
              ['Customer since', date(sub.startDate)],
              ['Contract', `${sub.contractNumber || '—'} · ${CONTRACT_LABEL[sub.plan.contract]}`],
            ]}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <DownloadContract />
          <Button asChild variant="outline" size="sm">
            <Link href="/organizer/subscription-history-v2">Subscription transactions</Link>
          </Button>
        </div>
      </Card>
    );
  }

  const notOnPlan = <span className="text-muted-foreground font-normal">not on your plan</span>;
  const rr = (m: Module): [ReactNode, ReactNode] => [MODULE_LABEL[m], modules.includes(m) ? commText(R, m) : notOnPlan];
  const hasProc = modules.includes('ordering') || modules.includes('reservations');
  const termsCard = (
    <Card title="Your commissions and terms">
      <KV
        rows={[
          rr('ordering'),
          [
            'Processing fee',
            hasProc
              ? `${pct(R.comm.proc)} of every amount collected through Pleis on ordering and reservations. Not charged when the guest pays you directly, and not charged on a part covered by a reservation voucher. Also charged on the amount of a refund you cause.`
              : notOnPlan,
          ],
          ['Tips', modules.includes('ordering') ? `${pct(R.comm.proc)} processing fee, no commission — Pleis processes the payment but sells nothing.` : notOnPlan],
          rr('reservations'),
          rr('ticketing'),
          [
            'Free allowance',
            `${R.allow.res} reservations and ${R.allow.ord} orders per calendar month, without commission. The processing fee is still charged.`,
          ],
          ['Billing setup fee', `${eur(R.prices.billing)} one-time${sub.price.billingSetupPaidAt ? ` · paid ${date(sub.price.billingSetupPaidAt)}` : ''}`],
        ]}
      />
    </Card>
  );

  return (
    <section className="space-y-4">
      {banner}
      <div className="grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
        {left}
        <div className="space-y-4">
          {priceCard}
          {billingCard}
          {termsCard}
        </div>
      </div>
    </section>
  );
};

export default OrganizerSubscription;
