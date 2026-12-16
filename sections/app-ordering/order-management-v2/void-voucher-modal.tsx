'use client';

import ButtonLoading from '@/components/common/button-loading';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useDeductVoucherMutation, useLazyLookupVoucherQuery, VoucherLookup } from '@/store/Reducer/order-management-v2-api';
import { getErrorMessage } from '@/utils/api';
import { showSuccess } from '@/utils/toast';
import React, { useEffect, useState } from 'react';

/**
 * Void voucher (Requirement Set #39): look a voucher up by code, check owner, value,
 * balance and expiry, then deduct part or all of the remaining balance.
 */
const EUR = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const eur = (v?: number | null) => EUR.format(Number(v) || 0);
const fmtDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', {
        timeZone: 'Europe/Zagreb',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

const STATUS_LABEL: Record<string, string> = {
  ISSUED: 'Active',
  PARTIALLY_USED: 'Partially used',
  USED: 'Used',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
  FORFEITED: 'Forfeited',
};

const Line = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-4 py-1 text-sm">
    <span className="text-gray-500 dark:text-gray-400">{label}</span>
    <span className="text-right font-semibold text-gray-900 dark:text-gray-100">{value}</span>
  </div>
);

export const VoidVoucherModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('');
  const [voucher, setVoucher] = useState<VoucherLookup | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState<VoucherLookup | null>(null);
  const [lookup, { isFetching: isLooking }] = useLazyLookupVoucherQuery();
  const [deduct, { isLoading: isDeducting }] = useDeductVoucherMutation();

  useEffect(() => {
    if (!open) return;
    setCode('');
    setAmount('');
    setVoucher(null);
    setError('');
    setDone(null);
  }, [open]);

  const usable = voucher && (voucher.status === 'ISSUED' || voucher.status === 'PARTIALLY_USED');
  const remaining = voucher?.remainingBalance ?? 0;
  const value = Number(String(amount).replace(',', '.'));
  const amountError =
    amount === '' ? '' : !(value > 0) ? 'Enter an amount greater than zero.' : value > remaining ? `The remaining balance is ${eur(remaining)}.` : '';

  const handleLookup = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    setError('');
    setVoucher(null);
    setAmount('');
    try {
      setVoucher(await lookup({ code: trimmed }).unwrap());
    } catch (err) {
      setError(getErrorMessage(err) || 'Voucher not found.');
    }
  };

  const handleDeduct = async () => {
    if (!voucher || !usable || amountError || !(value > 0)) return;
    setError('');
    try {
      const result = await deduct({ code: voucher.code, amount: Math.round(value * 100) / 100 }).unwrap();
      setDone(result);
      showSuccess(`${eur(result.deducted)} deducted. New balance ${eur(result.remainingBalance)}.`);
    } catch (err) {
      setError(getErrorMessage(err) || 'The deduction failed.');
      // The balance may have changed (an app order, another deduction): show it again.
      lookup({ code: voucher.code })
        .unwrap()
        .then(setVoucher)
        .catch(() => {});
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent aria-describedby={undefined} className="w-full max-w-md gap-0 p-0 dark:bg-[#222121]">
        <DialogHeader className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <DialogTitle className="text-lg font-bold">Void voucher</DialogTitle>
        </DialogHeader>

        <div className="max-h-[65vh] overflow-y-auto px-6 py-5">
          {done ? (
            <div className="rounded-lg border border-green-300 bg-green-50 p-4 text-sm text-green-900 dark:border-green-800 dark:bg-green-950/40 dark:text-green-100">
              <div className="font-semibold">
                {eur(done.deducted)} deducted from {done.code}
              </div>
              <div className="mt-1">
                New balance: <span className="font-semibold">{eur(done.remainingBalance)}</span>
                {done.status === 'USED' && ' · voucher fully used'}
              </div>
            </div>
          ) : (
            <>
              <div className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">Voucher code</div>
              <div className="flex gap-2">
                <Input
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.toUpperCase());
                    if (voucher) setVoucher(null);
                  }}
                  onKeyDown={(event) => event.key === 'Enter' && handleLookup()}
                  placeholder="PLS-XXXX-XXXX-XXXX"
                  aria-label="Voucher code"
                  autoFocus
                  className="h-11 bg-white font-mono dark:bg-[#1a1a1a]"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLookup}
                  disabled={!code.trim() || isLooking}
                  className="h-11 cursor-pointer font-semibold"
                >
                  {isLooking ? <ButtonLoading title="Checking" /> : 'Check'}
                </Button>
              </div>

              {voucher && (
                <div className="mt-4 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                  <Line label="Owner" value={[voucher.owner.name, voucher.owner.email].filter(Boolean).join(' · ')} />
                  <Line label="Original value" value={eur(voucher.originalValue)} />
                  <Line label="Remaining balance" value={eur(voucher.remainingBalance)} />
                  <Line label="Valid until" value={fmtDate(voucher.expiresAt)} />
                  <Line label="Status" value={STATUS_LABEL[voucher.status || ''] || '—'} />
                  <Line label="Reservation" value={[voucher.reservation.bookingId, voucher.reservation.venue].filter(Boolean).join(' · ') || '—'} />
                </div>
              )}

              {voucher && voucher.heldByOrder && (
                <div className="mt-3 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
                  Open order #{voucher.heldByOrder.orderNumber} is using this voucher. Finish or cancel that order first.
                </div>
              )}

              {voucher && !usable && (
                <div className="mt-3 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
                  This voucher is {(STATUS_LABEL[voucher.status || ''] || 'not active').toLowerCase()}. Nothing can be deducted.
                </div>
              )}

              {voucher && usable && !voucher.heldByOrder && (
                <>
                  <div className="mt-5 mb-2 flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">Amount</span>
                    <button
                      type="button"
                      onClick={() => setAmount(String(remaining))}
                      className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Full balance
                    </button>
                  </div>
                  <Input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0,00"
                    aria-label="Amount to deduct"
                    className="h-11 bg-white dark:bg-[#1a1a1a]"
                  />
                  {amountError && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{amountError}</p>}
                </>
              )}

              {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
            </>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          {done ? (
            <Button type="button" onClick={onClose} className="cursor-pointer font-semibold">
              Done
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={onClose} disabled={isDeducting} className="cursor-pointer font-semibold">
                Close
              </Button>
              {isDeducting ? (
                <Button type="button" disabled className="cursor-not-allowed bg-red-500 hover:bg-red-500">
                  <ButtonLoading />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleDeduct}
                  disabled={!usable || !!voucher?.heldByOrder || !(value > 0) || !!amountError}
                  className="cursor-pointer bg-red-500 font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {value > 0 && !amountError ? `Deduct ${eur(value)}` : 'Deduct'}
                </Button>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
