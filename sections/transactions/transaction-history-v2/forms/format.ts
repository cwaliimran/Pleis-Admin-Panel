import { parse, parseISO } from 'date-fns';
import type { MoneySplit } from '../types/types';

const EURO_FORMAT = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

export const formatEuro = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return EURO_FORMAT.format(value);
};

export const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(2)} %`;
};

export const formatSignedEuro = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return value < 0 ? `−€${Math.abs(value).toFixed(2)}` : `€${value.toFixed(2)}`;
};

export const getPleisFees = (moneySplit: MoneySplit): number | undefined => {
  if (moneySplit.pleisGross != null) return moneySplit.pleisGross;
  // Organizer view: a refund they caused also charges them its processing fee (P2; Q&A-5 #13).
  const fees = [moneySplit.commissionAmount, moneySplit.processingFeeAmount, moneySplit.serviceFeeAmount, moneySplit.refundProcessingFeeAmount].filter(
    (fee): fee is number => fee != null
  );
  return fees.length ? fees.reduce((total, fee) => total + Math.round(fee * 100), 0) / 100 : undefined;
};

export const capturedTimestamp = (value: string | null): number | null => {
  if (!value) return null;
  const parsed = value.includes('/') ? parse(value, 'dd/MM/yyyy HH:mm', new Date()) : parseISO(value);
  const timestamp = parsed.getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
};
