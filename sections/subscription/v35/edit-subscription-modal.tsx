'use client';

/**
 * Edit Subscription window, admin (Subscription spec v3.5 §5): every field. Override
 * fields are blank when inheriting the platform default (shown as the placeholder);
 * a set value is marked (custom). Rates and the final amount need a reason.
 */
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Contract,
  Module,
  useGetCompanySubscriptionQuery,
  useGetPriceManagementQuery,
  usePreviewCompanySubscriptionMutation,
  useSaveCompanySubscriptionMutation,
} from '@/store/Reducer/company-subscription-api';
import { showError, showSuccess } from '@/utils/toast';
import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import { CONTRACT_LABEL, date, eur, hasTxn, MODULE_LABEL, MODULES } from './format';
import ChangeLog from './change-log';
import DownloadContract from './download-contract';
import PriceBreakdown from './price-breakdown';

type Str = string;
interface Form {
  modules: Module[];
  orgs: Str;
  contract: Contract;
  renewalMode: 'automatic' | 'manual';
  startDate: Str;
  status: 'Active' | 'Inactive';
  px: Record<'ordering' | 'reservations' | 'loyalty' | 'billing', Str>;
  comm: Record<'ordering' | 'reservations' | 'ticketing' | 'proc' | 'resFloor' | 'resCap', Str>;
  svc: Record<'rate' | 'fix' | 'vat', Str>;
  allow: Record<'res' | 'ord', Str>;
  finalAmount: Str;
  reason: Str;
}

const s = (v: number | null | undefined) => (v == null ? '' : String(v));

const Field: FC<{ label: string; custom?: boolean; children: ReactNode }> = ({ label, custom, children }) => (
  <div className="space-y-1">
    <Label className="text-xs">
      {label}
      {custom && <span className="ml-1 text-blue-600">(custom)</span>}
    </Label>
    {children}
  </div>
);

const Section: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="space-y-3 rounded-lg border p-4">
    <p className="text-sm font-semibold">{title}</p>
    {children}
  </div>
);

interface Props {
  open: boolean;
  companyId: string | null;
  onClose: () => void;
  onSaved: () => void;
}

const EditSubscriptionModal: FC<Props> = ({ open, companyId, onClose, onSaved }) => {
  const { data: sub, isFetching } = useGetCompanySubscriptionQuery({ isAdmin: true, companyId: companyId || '' }, { skip: !open || !companyId });
  const { data: D } = useGetPriceManagementQuery(undefined, { skip: !open });
  const [save, { isLoading: saving }] = useSaveCompanySubscriptionMutation();
  const [preview] = usePreviewCompanySubscriptionMutation();
  const [form, setForm] = useState<Form | null>(null);
  const [afterMonthly, setAfterMonthly] = useState<number | null>(null);

  useEffect(() => {
    if (!sub) return;
    const o = sub.overrides;
    setForm({
      modules: sub.plan.modules,
      orgs: String(sub.plan.orgs),
      contract: sub.plan.contract,
      renewalMode: sub.renewalMode,
      startDate: sub.startDate ? sub.startDate.slice(0, 10) : '',
      status: sub.status,
      px: { ordering: s(o?.px.ordering), reservations: s(o?.px.reservations), loyalty: s(o?.px.loyalty), billing: s(o?.px.billing) },
      comm: {
        ordering: s(o?.comm.ordering),
        reservations: s(o?.comm.reservations),
        ticketing: s(o?.comm.ticketing),
        proc: s(o?.comm.proc),
        resFloor: s(o?.comm.resFloor),
        resCap: s(o?.comm.resCap),
      },
      svc: { rate: s(o?.svc.rate), fix: s(o?.svc.fix), vat: s(o?.svc.vat) },
      allow: { res: s(o?.allow.res), ord: s(o?.allow.ord) },
      finalAmount: String(sub.price.monthly),
      reason: '',
    });
  }, [sub]);

  // Live price of the plan being edited.
  useEffect(() => {
    if (!form || !companyId) return;
    const t = setTimeout(async () => {
      try {
        const p = await preview({ isAdmin: true, companyId, patch: { modules: form.modules, orgs: Number(form.orgs) || 1, contract: form.contract } }).unwrap();
        setAfterMonthly(p.afterMonthly);
      } catch {
        setAfterMonthly(null);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [form?.modules, form?.orgs, form?.contract, companyId, preview, form]);

  const dirtyRates = useMemo(() => {
    if (!form || !sub?.overrides) return false;
    const o = sub.overrides;
    return (
      (['ordering', 'reservations', 'ticketing', 'proc', 'resFloor', 'resCap'] as const).some((k) => form.comm[k] !== s(o.comm[k])) ||
      (['rate', 'fix', 'vat'] as const).some((k) => form.svc[k] !== s(o.svc[k])) ||
      (['res', 'ord'] as const).some((k) => form.allow[k] !== s(o.allow[k]))
    );
  }, [form, sub]);
  const dirtyFinal = Boolean(form && sub && Number(form.finalAmount) !== sub.price.monthly);
  const needsReason = dirtyRates || dirtyFinal;

  if (!open) return null;

  const up = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const upIn = (group: 'px' | 'comm' | 'svc' | 'allow', key: string, v: string) =>
    setForm((f) => (f ? { ...f, [group]: { ...f[group], [key]: v } } : f));
  const toggle = (m: Module, on: boolean) => {
    if (!form) return;
    let next = on ? [...form.modules, m] : form.modules.filter((x) => x !== m);
    if (!hasTxn(next)) next = next.filter((x) => x !== 'loyalty');
    up('modules', next);
  };

  const handleSave = async () => {
    if (!form || !companyId) return;
    if (needsReason && !form.reason.trim()) {
      showError('Enter a reason for the change of rates or of the final amount.');
      return;
    }
    try {
      await save({
        isAdmin: true,
        companyId,
        patch: {
          modules: form.modules,
          orgs: Number(form.orgs) || 1,
          contract: form.contract,
          renewalMode: form.renewalMode,
          status: form.status,
          ...(form.startDate ? { startDate: form.startDate } : {}),
          px: form.px,
          comm: form.comm,
          svc: form.svc,
          allow: form.allow,
          ...(dirtyFinal ? { finalAmount: form.finalAmount } : {}),
          reason: form.reason,
        },
      }).unwrap();
      showSuccess('Subscription saved');
      onSaved();
      onClose();
    } catch (e) {
      const err = e as { data?: { message?: string } };
      showError(err?.data?.message || 'Could not save the subscription');
    }
  };

  const ph = (v: number | undefined, unit = '') => (v == null ? '' : `${v}${unit}`);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="dark:bg-secondary max-h-[92vh] w-full overflow-y-auto md:max-w-[820px]!">
        <DialogHeader>
          <DialogTitle>Edit subscription</DialogTitle>
          <DialogDescription>
            {sub ? `${sub.company} · ${sub.contractHolder}` : isFetching ? 'Loading…' : ''}
          </DialogDescription>
        </DialogHeader>

        {form && sub && D && (
          <div className="space-y-4">
            <Section title="Contract">
              <div className="grid gap-3 md:grid-cols-3">
                <Field label="Contract type">
                  <select className="h-9 w-full rounded-md border bg-transparent px-2 text-sm" value={form.contract} onChange={(e) => up('contract', e.target.value as Contract)}>
                    {(Object.keys(CONTRACT_LABEL) as Contract[]).map((c) => (
                      <option key={c} value={c}>
                        {CONTRACT_LABEL[c]}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Number of organizations">
                  <Input type="number" min={1} value={form.orgs} onChange={(e) => up('orgs', e.target.value)} />
                </Field>
                <Field label="Renewal mode">
                  <select className="h-9 w-full rounded-md border bg-transparent px-2 text-sm" value={form.renewalMode} onChange={(e) => up('renewalMode', e.target.value as Form['renewalMode'])}>
                    <option value="automatic">Automatic</option>
                    <option value="manual">Manual</option>
                  </select>
                </Field>
                <Field label="Start date">
                  <Input type="date" value={form.startDate} onChange={(e) => up('startDate', e.target.value)} />
                </Field>
                <Field label="Next due date">
                  <Input value={date(sub.nextDueAt)} readOnly disabled />
                </Field>
                <Field label="Billing state">
                  <Input value={sub.billingState === 'past_due' ? 'Past due' : 'Current'} readOnly disabled />
                </Field>
                <Field label="Status">
                  <select className="h-9 w-full rounded-md border bg-transparent px-2 text-sm" value={form.status} onChange={(e) => up('status', e.target.value as Form['status'])}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </Field>
              </div>
            </Section>

            <Section title="Modules">
              <div className="flex flex-wrap gap-4">
                {MODULES.map((m) => {
                  const disabled = m === 'loyalty' && !hasTxn(form.modules);
                  return (
                    <label key={m} className={`flex items-center gap-2 text-sm ${disabled ? 'opacity-50' : ''}`}>
                      <Checkbox checked={form.modules.includes(m)} disabled={disabled} onCheckedChange={(v) => toggle(m, Boolean(v))} />
                      {MODULE_LABEL[m]}
                    </label>
                  );
                })}
              </div>
            </Section>

            <Section title="Module prices (per month)">
              <div className="grid gap-3 md:grid-cols-4">
                {(['ordering', 'reservations', 'loyalty'] as const).map((m) => (
                  <Field key={m} label={MODULE_LABEL[m]} custom={form.px[m] !== ''}>
                    <Input type="number" step="0.01" placeholder={ph(D.prices[m], ' €')} value={form.px[m]} onChange={(e) => upIn('px', m, e.target.value)} />
                  </Field>
                ))}
                <Field label="Billing setup fee" custom={form.px.billing !== ''}>
                  <Input type="number" step="0.01" placeholder={ph(D.billingSetupFee, ' €')} value={form.px.billing} onChange={(e) => upIn('px', 'billing', e.target.value)} />
                </Field>
              </div>
            </Section>

            <Section title="Commission rates">
              <div className="grid gap-3 md:grid-cols-4">
                {(['ordering', 'reservations', 'ticketing'] as const).map((m) => (
                  <Field key={m} label={`${MODULE_LABEL[m]} %`} custom={form.comm[m] !== ''}>
                    <Input type="number" step="0.01" placeholder={ph(D.comm[m], ' %')} value={form.comm[m]} onChange={(e) => upIn('comm', m, e.target.value)} />
                  </Field>
                ))}
                <Field label="Processing fee %" custom={form.comm.proc !== ''}>
                  <Input type="number" step="0.01" placeholder={ph(D.comm.proc, ' %')} value={form.comm.proc} onChange={(e) => upIn('comm', 'proc', e.target.value)} />
                </Field>
              </div>
            </Section>

            {/* This Company's own reservation floor & cap; blank inherits Price Management. */}
            <Section title="Reservation floor & cap">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Floor" custom={form.comm.resFloor !== ''}>
                  <Input type="number" step="0.01" min={0} placeholder={ph(D.resFloor, ' €')} value={form.comm.resFloor} onChange={(e) => upIn('comm', 'resFloor', e.target.value)} />
                </Field>
                <Field label="Cap" custom={form.comm.resCap !== ''}>
                  <Input type="number" step="0.01" min={0} placeholder={ph(D.resCap, ' €')} value={form.comm.resCap} onChange={(e) => upIn('comm', 'resCap', e.target.value)} />
                </Field>
              </div>
            </Section>

            {form.modules.includes('ticketing') && (
              <Section title="Ticketing service fee">
                <div className="grid gap-3 md:grid-cols-3">
                  <Field label="Percentage" custom={form.svc.rate !== ''}>
                    <Input type="number" step="0.01" placeholder={ph(D.svc.rate, ' %')} value={form.svc.rate} onChange={(e) => upIn('svc', 'rate', e.target.value)} />
                  </Field>
                  <Field label="Fixed amount" custom={form.svc.fix !== ''}>
                    <Input type="number" step="0.01" placeholder={ph(D.svc.fix, ' €')} value={form.svc.fix} onChange={(e) => upIn('svc', 'fix', e.target.value)} />
                  </Field>
                  <Field label="VAT" custom={form.svc.vat !== ''}>
                    <Input type="number" step="0.01" placeholder={ph(D.svc.vat, ' %')} value={form.svc.vat} onChange={(e) => upIn('svc', 'vat', e.target.value)} />
                  </Field>
                </div>
              </Section>
            )}

            <Section title="Free allowance (per calendar month)">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Reservations" custom={form.allow.res !== ''}>
                  <Input type="number" min={0} placeholder={ph(D.allow.res)} value={form.allow.res} onChange={(e) => upIn('allow', 'res', e.target.value)} />
                </Field>
                <Field label="Orders" custom={form.allow.ord !== ''}>
                  <Input type="number" min={0} placeholder={ph(D.allow.ord)} value={form.allow.ord} onChange={(e) => upIn('allow', 'ord', e.target.value)} />
                </Field>
              </div>
            </Section>

            <Section title="Pricing">
              <PriceBreakdown price={sub.price} />
              {afterMonthly != null && afterMonthly !== sub.price.monthly && (
                <p className="text-sm">
                  After this change: <b>{eur(afterMonthly)}</b> / month
                </p>
              )}
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Calculated price">
                  <Input value={eur(sub.price.calculated)} readOnly disabled />
                </Field>
                <Field label="Final amount (per month)">
                  <Input type="number" step="0.01" value={form.finalAmount} onChange={(e) => up('finalAmount', e.target.value)} />
                </Field>
              </div>
            </Section>

            {companyId && <ChangeLog companyId={companyId} />}
            {companyId && (
              <div>
                <DownloadContract companyId={companyId} />
              </div>
            )}

            {needsReason && (
              <div className="space-y-1">
                <Label htmlFor="sub-reason">Reason</Label>
                <Textarea id="sub-reason" value={form.reason} onChange={(e) => up('reason', e.target.value)} className="min-h-16" />
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={saving || !form} onClick={handleSave}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditSubscriptionModal;
