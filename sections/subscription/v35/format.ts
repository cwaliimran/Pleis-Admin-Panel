import type { Contract, Module } from '@/store/Reducer/company-subscription-api';

export const MODULES: Module[] = ['ordering', 'reservations', 'ticketing', 'loyalty'];
export const TXN_MODULES: Module[] = ['ordering', 'reservations', 'ticketing'];
export const MODULE_LABEL: Record<Module, string> = { ordering: 'Ordering', reservations: 'Reservations', ticketing: 'Ticketing', loyalty: 'Loyalty' };
export const CONTRACT_LABEL: Record<Contract, string> = { monthly: 'Monthly', annual: 'Annual', twoyear: 'Two-year' };

const EUR = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
export const eur = (v: number | null | undefined) => (v == null ? '—' : EUR.format(v));
export const pct = (v: number | null | undefined) => (v == null ? '—' : `${Number(v.toFixed(2))} %`);
export const date = (v: string | null | undefined) =>
  v ? new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const modNames = (mods: Module[]) => (mods.length ? mods.map((m) => MODULE_LABEL[m]).join(', ') : 'Pleis Base');
export const hasTxn = (mods: Module[]) => mods.some((m) => TXN_MODULES.includes(m));
