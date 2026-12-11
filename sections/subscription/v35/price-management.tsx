'use client';

/**
 * Price Management (Subscription spec v3.5 §11 section order): billing setup fee; module
 * pricing with the ticketing service fee; commission rates with the processing fee,
 * reservation floor & cap and free allowance; discounts.
 */
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { PlatformDefaults, useGetPriceManagementQuery, useSavePriceManagementMutation } from '@/store/Reducer/company-subscription-api';
import { showError, showSuccess } from '@/utils/toast';
import { FC, ReactNode, useEffect, useState } from 'react';

const Block: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="dark:bg-secondary space-y-3 rounded-2xl bg-white p-6 shadow-sm">
    <h3 className="text-base font-semibold">{title}</h3>
    {children}
  </div>
);

const Sub: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="space-y-2 rounded-lg border p-4">
    <p className="text-sm font-medium">{title}</p>
    {children}
  </div>
);

// The field keeps what is typed, so it can be cleared before a new number is
// entered; an empty field counts as 0 once it loses focus.
const Num: FC<{ label: string; value: number; onChange: (v: number) => void; suffix?: string }> = ({ label, value, onChange, suffix }) => {
  const [draft, setDraft] = useState(Number.isFinite(value) ? String(value) : '');
  useEffect(() => {
    setDraft((d) => (d !== '' && Number(d) === value ? d : Number.isFinite(value) ? String(value) : ''));
  }, [value]);
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <div className="flex items-center gap-1">
        <Input
          type="number"
          step="0.01"
          value={draft}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            if (raw !== '' && Number.isFinite(Number(raw))) onChange(Number(raw));
          }}
          onBlur={() => {
            if (draft === '') {
              setDraft('0');
              onChange(0);
            }
          }}
        />
        {suffix && <span className="text-muted-foreground text-sm">{suffix}</span>}
      </div>
    </div>
  );
};

const FieldSkeleton: FC = () => (
  <div className="space-y-1">
    <Skeleton className="h-3 w-24" />
    <Skeleton className="h-9 w-full" />
  </div>
);

// Mirrors the form layout: one block per section, with the same field grids.
const SKELETON_BLOCKS: { title: string; cols: string; fields: number; subs: number[] }[] = [
  { title: 'w-36', cols: 'max-w-xs', fields: 1, subs: [] },
  { title: 'w-32', cols: 'grid gap-3 md:grid-cols-4', fields: 4, subs: [3] },
  { title: 'w-36', cols: 'grid gap-3 md:grid-cols-3', fields: 3, subs: [1, 2, 2] },
  { title: 'w-24', cols: '', fields: 0, subs: [2, 6, 1] },
];

const SUB_COLS: Record<number, string> = {
  1: 'max-w-xs',
  2: 'grid gap-3 md:grid-cols-2',
  3: 'grid gap-3 md:grid-cols-3',
  6: 'grid gap-3 md:grid-cols-6',
};

const PriceManagementSkeleton: FC = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading price management">
    {SKELETON_BLOCKS.map((block, bi) => (
      <div key={bi} className="dark:bg-secondary space-y-3 rounded-2xl bg-white p-6 shadow-sm">
        <Skeleton className={`h-5 ${block.title}`} />
        {block.fields > 0 && (
          <div className={block.cols}>
            {Array.from({ length: block.fields }).map((_, i) => (
              <FieldSkeleton key={i} />
            ))}
          </div>
        )}
        {block.subs.map((n, si) => (
          <div key={si} className="space-y-2 rounded-lg border p-4">
            <Skeleton className="h-4 w-40" />
            <div className={SUB_COLS[n]}>
              {Array.from({ length: n }).map((_, i) => (
                <FieldSkeleton key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    ))}
    <div className="flex justify-end">
      <Skeleton className="h-9 w-20" />
    </div>
  </div>
);

const PriceManagement: FC = () => {
  const { data, isFetching } = useGetPriceManagementQuery();
  const [save, { isLoading }] = useSavePriceManagementMutation();
  const [f, setF] = useState<PlatformDefaults | null>(null);
  useEffect(() => {
    if (data) setF(JSON.parse(JSON.stringify(data)));
  }, [data]);
  if (!f) return isFetching ? <PriceManagementSkeleton /> : null;

  const set = (path: string, v: number) =>
    setF((prev) => {
      if (!prev) return prev;
      const next = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let o = next;
      keys.slice(0, -1).forEach((k) => (o = o[k]));
      o[keys[keys.length - 1]] = v;
      return next;
    });

  const handleSave = async () => {
    try {
      await save(f).unwrap();
      showSuccess('Price Management saved');
    } catch {
      showError('Could not save Price Management');
    }
  };

  return (
    <div className="space-y-4">
      <Block title="Billing setup fee">
        <div className="max-w-xs">
          <Num label="One-time, per Company" value={f.billingSetupFee} onChange={(v) => set('billingSetupFee', v)} suffix="€" />
        </div>
      </Block>

      <Block title="Module pricing">
        <div className="grid gap-3 md:grid-cols-4">
          <Num label="Ordering / month" value={f.prices.ordering} onChange={(v) => set('prices.ordering', v)} suffix="€" />
          <Num label="Reservations / month" value={f.prices.reservations} onChange={(v) => set('prices.reservations', v)} suffix="€" />
          <Num label="Loyalty / month" value={f.prices.loyalty} onChange={(v) => set('prices.loyalty', v)} suffix="€" />
          <div className="space-y-1">
            <Label className="text-xs">Ticketing / month</Label>
            <Input value="€0.00" readOnly disabled />
          </div>
        </div>
        <Sub title="Ticketing service fee">
          <div className="grid gap-3 md:grid-cols-3">
            <Num label="Percentage" value={f.svc.rate} onChange={(v) => set('svc.rate', v)} suffix="%" />
            <Num label="Fixed amount" value={f.svc.fix} onChange={(v) => set('svc.fix', v)} suffix="€" />
            <Num label="VAT" value={f.svc.vat} onChange={(v) => set('svc.vat', v)} suffix="%" />
          </div>
        </Sub>
      </Block>

      <Block title="Commission rates">
        <div className="grid gap-3 md:grid-cols-3">
          <Num label="Ordering" value={f.comm.ordering} onChange={(v) => set('comm.ordering', v)} suffix="%" />
          <Num label="Reservations" value={f.comm.reservations} onChange={(v) => set('comm.reservations', v)} suffix="%" />
          <Num label="Ticketing" value={f.comm.ticketing} onChange={(v) => set('comm.ticketing', v)} suffix="%" />
        </div>
        <Sub title="Processing fee">
          <div className="max-w-xs">
            <Num label="Of the amount Pleis collects" value={f.comm.proc} onChange={(v) => set('comm.proc', v)} suffix="%" />
          </div>
        </Sub>
        <Sub title="Reservation floor & cap">
          <div className="grid gap-3 md:grid-cols-2">
            <Num label="Floor" value={f.resFloor} onChange={(v) => set('resFloor', v)} suffix="€" />
            <Num label="Cap" value={f.resCap} onChange={(v) => set('resCap', v)} suffix="€" />
          </div>
        </Sub>
        <Sub title="Free allowance (per Company and calendar month)">
          <div className="grid gap-3 md:grid-cols-2">
            <Num label="Reservations" value={f.allow.res} onChange={(v) => set('allow.res', v)} />
            <Num label="Orders" value={f.allow.ord} onChange={(v) => set('allow.ord', v)} />
          </div>
        </Sub>
      </Block>

      <Block title="Discounts">
        <Sub title="Bundle">
          <div className="grid gap-3 md:grid-cols-2">
            <Num label="2 modules" value={f.bundle[2]} onChange={(v) => set('bundle.2', v)} suffix="%" />
            <Num label="3 modules" value={f.bundle[3]} onChange={(v) => set('bundle.3', v)} suffix="%" />
          </div>
        </Sub>
        <Sub title="Multi-organization (% of the single-organization price)">
          <div className="grid gap-3 md:grid-cols-6">
            {f.multiOrg.map((v, i) => (
              <Num key={i} label={i === 5 ? '6+ orgs' : `${i + 1} org${i ? 's' : ''}`} value={v} onChange={(n) => set(`multiOrg.${i}`, n)} suffix="%" />
            ))}
          </div>
        </Sub>
        <Sub title="Term (Annual and Two-year)">
          <div className="max-w-xs">
            <Num label="Discount" value={f.termDiscount} onChange={(v) => set('termDiscount', v)} suffix="%" />
          </div>
        </Sub>
      </Block>

      <div className="flex justify-end">
        <Button disabled={isLoading} onClick={handleSave}>
          {isLoading ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </div>
  );
};

export default PriceManagement;
