'use client';

import type { SubscriptionView } from '@/store/Reducer/company-subscription-api';
import { FC } from 'react';
import { eur, pct } from './format';

/** The breakdown of spec §6 down to the monthly price, with the lowered price line when there is one. */
const PriceBreakdown: FC<{ price: SubscriptionView['price']; showSetup?: boolean }> = ({ price, showSetup = true }) => {
  const rows: [string, string][] = [['Modules', eur(price.base)]];
  if (price.bundlePct) rows.push([`Bundle discount (−${pct(price.bundlePct)})`, eur(price.afterBundle)]);
  if (price.orgs > 1 || price.perOrgPct !== 100) rows.push([`${price.orgs} organizations × ${pct(price.perOrgPct)}`, eur(price.total)]);
  if (price.termPct) rows.push([`Term discount (−${pct(price.termPct)})`, `−${eur(price.termDiscount)}`]);
  if (price.loweredPct) {
    rows.push(['Calculated price', eur(price.calculated)]);
    rows.push([`Lowered price (−${pct(price.loweredPct)})`, eur(price.monthly)]);
  }
  return (
    <div className="space-y-1.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <span className="text-muted-foreground">{k}</span>
          <span className="tabular-nums">{v}</span>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t pt-1.5 font-semibold">
        <span>Monthly price</span>
        <span className="tabular-nums">{eur(price.monthly)}</span>
      </div>
      {showSetup && price.setupFeeDue > 0 && (
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Billing setup fee (one-time)</span>
          <span className="tabular-nums">{eur(price.setupFeeDue)}</span>
        </div>
      )}
    </div>
  );
};

export default PriceBreakdown;
