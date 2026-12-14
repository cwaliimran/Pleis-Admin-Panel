'use client';

/**
 * Refund via Monri (Monri v1.9 §6; prototype v12.8 refund dialog).
 * Step 1: context, what is refunded, reason, live preview from the server.
 * Step 2: "are you sure" with the same amounts, then one request with an
 * idempotency key made when the dialog opens, so a double click refunds once.
 */
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCreateRefundMutation, useGetRefundContextQuery, usePreviewRefundMutation } from '@/store/Reducer/loyalty-transactions-api';
import { showError, showInfo, showSuccess } from '@/utils/toast';
import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import { CATEGORY_CONFIG } from '../../config/config';
import { formatEuro } from '../../forms/format';
import { Transaction } from '../../types/types';
import { REFUSAL_MESSAGES, refusalMessage } from './refund-messages';

type Mode = 'full' | 'items' | 'amount';
type Cause = 'guest' | 'organizer' | 'pleis' | null;

interface RefundLine {
  lineId: string;
  kind: 'item' | 'combo' | 'ticket';
  title: string;
  holder?: string;
  status?: string;
  quantity: number;
  unitCents: number;
  refundedQuantity: number;
  refundableQuantity: number;
}

interface RefundReason {
  code: string;
  cause: Cause;
  noteRequired: boolean;
  superadminOnly: boolean;
  label: string;
}

interface RefundContext {
  original: {
    id: string;
    module: 'ORDERING' | 'TICKETING' | 'RESERVATION' | 'SUBSCRIPTION';
    capturedCents: number;
    refundedCents: number;
    refundableCents: number;
    refundableWithoutTipCents: number;
    tipLeftCents: number;
    serviceFeeCents: number;
    payoutStatus: string | null;
    afterPayout: boolean;
    statementId: string | null;
  };
  blocked: string | null;
  modes: Mode[];
  reasons: RefundReason[];
  defaultReason: string;
  lines: RefundLine[];
  reservation: { status: string; voucherCode: string | null; voucherStatus: string | null } | null;
  oneMonriRefundOnly: boolean;
  monriRefundsSoFar: number;
}

interface PreviewAmounts {
  causedBy: Cause;
  mode: Mode;
  closes: boolean;
  baseCents: number;
  tipCents: number;
  commissionCents: number;
  p1Cents: number;
  p2Cents: number;
  guestGetsCents: number;
  cardCents: number;
  voucherReleasedCents: number;
  guestRetainedCents: number;
  organizerCostCents: number;
  penaltyCents: number;
}

interface Preview {
  amounts: PreviewAmounts;
  items: { lineId: string; title: string; quantity: number; amountCents: number }[];
  refused: { code: string; details?: Record<string, unknown> } | null;
  warnings: string[];
}

const eur = (cents: number | null | undefined) => formatEuro(cents == null ? null : cents / 100);
const CAUSE_LABEL: Record<string, string> = { guest: 'Guest', organizer: 'Organizer', pleis: 'Pleis' };
const MODULE_LABEL: Record<string, string> = { ORDERING: 'Ordering', TICKETING: 'Ticketing', RESERVATION: 'Reservations', SUBSCRIPTION: 'Subscriptions' };

const newKey = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const errorCode = (error: unknown): string | null => {
  const e = error as { data?: { data?: { code?: string }; message?: string } };
  return e?.data?.data?.code || e?.data?.message || null;
};

interface RefundTransactionModalProps {
  open: boolean;
  transaction: Transaction | null;
  isOrganizer: boolean;
  onClose: () => void;
  onDone: () => void;
}

const Row: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="grid grid-cols-[170px_1fr] gap-3 border-b px-3 py-2 text-sm last:border-b-0">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="min-w-0">{children}</dd>
  </div>
);

const Stat: FC<{ k: string; v: ReactNode; s?: ReactNode }> = ({ k, v, s }) => (
  <div className="rounded-lg border p-3">
    <p className="text-muted-foreground text-xs">{k}</p>
    <p className="mt-1 font-semibold tabular-nums">{v}</p>
    {s && <p className="text-muted-foreground mt-0.5 text-xs">{s}</p>}
  </div>
);

const RefundTransactionModal: FC<RefundTransactionModalProps> = ({ open, transaction, isOrganizer, onClose, onDone }) => {
  const isAdmin = !isOrganizer;
  const entryId = transaction ? transaction.ledgerEntryId || transaction.id : '';
  const { data: ctx, isFetching: loadingCtx, isError: ctxError } = useGetRefundContextQuery(
    { isAdmin, originalEntryId: entryId },
    { skip: !open || !entryId, refetchOnMountOrArgChange: true },
  );
  const [previewRefund] = usePreviewRefundMutation();
  const [createRefund] = useCreateRefundMutation();

  const [mode, setMode] = useState<Mode>('full');
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [sending, setSending] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(newKey);

  const context = ctx as RefundContext | undefined;
  const moduleCode = context?.original.module;
  const isTicketing = moduleCode === 'TICKETING';

  // New dialog: new key, clean form.
  useEffect(() => {
    if (!open) return;
    setIdempotencyKey(newKey());
    setMode('full');
    setPicked({});
    setAmount('');
    setNote('');
    setPreview(null);
    setPreviewError(null);
    setAsking(false);
    setSending(false);
  }, [open, entryId]);

  useEffect(() => {
    if (!context) return;
    setReason(context.defaultReason);
    if (context.original.module === 'TICKETING') {
      // Per ticket (prototype): the first ticket still refundable is ticked.
      const first = context.lines.find((l) => l.refundableQuantity > 0);
      setMode('items');
      setPicked(first ? { [first.lineId]: 1 } : {});
    }
  }, [context]);

  const reasonInfo = context?.reasons.find((r) => r.code === reason);
  const pickedItems = useMemo(
    () => Object.entries(picked).filter(([, q]) => q > 0).map(([lineId, quantity]) => ({ lineId, quantity })),
    [picked],
  );
  const amountCents = Math.round(Number(String(amount).replace(',', '.')) * 100);

  const clientError = useMemo(() => {
    if (!context) return null;
    if (reasonInfo?.noteRequired && !note.trim()) return 'A note is required for Other.';
    if (mode === 'items' && !pickedItems.length) return isTicketing ? 'Select at least one ticket.' : 'Select at least one item.';
    if (mode === 'amount') {
      if (!(amountCents > 0)) return 'Enter an amount above zero.';
      if (amountCents > context.original.refundableWithoutTipCents) {
        return `The refund cannot exceed what is still refundable, ${eur(context.original.refundableWithoutTipCents)}.`;
      }
    }
    return null;
  }, [context, reasonInfo, note, mode, pickedItems, amountCents, isTicketing]);

  // Live preview from the server: the same calculation the refund runs.
  useEffect(() => {
    if (!open || !context || context.blocked || !reason) return;
    if (mode === 'items' && !pickedItems.length) {
      setPreview(null);
      return;
    }
    if (mode === 'amount' && !(amountCents > 0)) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setPreviewing(true);
      try {
        const res = (await previewRefund({
          isAdmin,
          originalEntryId: context.original.id,
          mode,
          amountCents: mode === 'amount' ? amountCents : undefined,
          items: mode === 'items' ? pickedItems : undefined,
          reasonCode: reason,
          note: note || '-',
        }).unwrap()) as Preview;
        if (!cancelled) {
          setPreview(res);
          setPreviewError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setPreview(null);
          setPreviewError(refusalMessage(errorCode(error)));
        }
      } finally {
        if (!cancelled) setPreviewing(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, context, mode, pickedItems, amountCents, reason, note, isAdmin, previewRefund]);

  if (!transaction) return null;

  const a = preview?.amounts;
  const refusedText = preview?.refused ? refusalMessage(preview.refused.code) : null;
  const blockingError = clientError || previewError || refusedText;
  const canRefund = Boolean(a && !blockingError && !previewing && !loadingCtx);
  const method = transaction.paymentMethod || 'the card that paid';
  const buyer = transaction.user?.name || 'Guest';
  const leftAfter = context && a ? context.original.refundableCents - a.baseCents : 0;

  const what = (() => {
    if (!a || !context) return '—';
    if (mode === 'items') return (preview?.items || []).map((it) => `${isTicketing ? '' : `${it.quantity}× `}${it.title}`).join(', ');
    if (mode === 'amount') return `An amount of ${eur(a.baseCents)}`;
    if (moduleCode === 'RESERVATION') return 'The whole prepayment';
    if (moduleCode === 'SUBSCRIPTION') return 'The whole subscription payment';
    return `Everything still refundable${a.tipCents > 0 ? ', the tip included' : ''}`;
  })();

  const handleClose = () => {
    if (sending) return;
    onClose();
  };

  const handleConfirm = async () => {
    if (!context || !a || sending) return;
    setSending(true);
    try {
      const res = (await createRefund({
        isAdmin,
        idempotencyKey,
        originalEntryId: context.original.id,
        mode,
        amountCents: mode === 'amount' ? amountCents : undefined,
        items: mode === 'items' ? pickedItems : undefined,
        reasonCode: reason,
        note,
      }).unwrap()) as { attempt?: { status: string; refundNumber?: string } };
      const attempt = res?.attempt;
      if (attempt?.status === 'approved') {
        showSuccess(`Refunded ${eur(a.guestGetsCents)} · ${attempt.refundNumber || ''}`.trim());
      } else if (attempt?.status === 'unknown') {
        showInfo(REFUSAL_MESSAGES.refund_unknown);
      } else {
        showSuccess('Refund sent to Monri.');
      }
      onDone();
      onClose();
    } catch (error) {
      const code = errorCode(error);
      showError(code === 'refund_declined' ? 'Monri declined the refund. Nothing was refunded.' : refusalMessage(code));
      setSending(false);
      // Monri was never reached: nothing changed, so a click on Refund starts a new attempt.
      if (code === 'refund_not_sent') {
        setIdempotencyKey(newKey());
        onDone();
      }
      if (code === 'refund_declined') {
        onDone();
        onClose();
      }
    }
  };

  // Who pays the processing fee of the refund, in plain words.
  const feeLine =
    a?.causedBy === 'organizer'
      ? `Processing fee ${eur(a.p2Cents)}, paid by the organizer`
      : a?.causedBy === 'guest'
        ? `Cancel fee ${eur(a.guestRetainedCents)}, kept from the guest`
        : null;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && handleClose()}>
      <DialogContent className="dark:bg-secondary mx-auto max-h-[92vh] w-full overflow-y-auto md:max-w-[760px]!">
        <DialogHeader>
          <DialogTitle>Refund via Monri · {transaction.transactionId}</DialogTitle>
          <DialogDescription>
            {CATEGORY_CONFIG[transaction.category]?.label || MODULE_LABEL[moduleCode || ''] || ''} · {buyer} · captured {transaction.capturedAt || '—'} ·{' '}
            {transaction.organization || '—'}
          </DialogDescription>
        </DialogHeader>

        {loadingCtx && !context && <p className="text-muted-foreground py-6 text-center text-sm">Loading…</p>}
        {ctxError && <p className="py-6 text-center text-sm text-red-600">Could not load this transaction.</p>}

        {context && context.blocked && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
            {refusalMessage(context.blocked)}
          </div>
        )}

        {context && !context.blocked && !asking && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat k="Captured" v={eur(context.original.capturedCents)} s={`already refunded ${eur(context.original.refundedCents)}`} />
              <Stat k="Refundable now" v={eur(context.original.refundableCents)} />
              <Stat k="Paid with" v={<span className="text-sm">{method}</span>} s={transaction.paymentSubNote} />
              <Stat k="Payout state" v={context.original.afterPayout ? 'PAID' : context.original.payoutStatus || '—'} />
            </div>

            {/* What is refunded */}
            {isTicketing ? (
              <div className="space-y-2">
                <Label>Tickets</Label>
                <div className="space-y-1.5 rounded-lg border p-3">
                  {context.lines.map((l) => (
                    <label key={l.lineId} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        disabled={l.refundableQuantity <= 0}
                        checked={Boolean(picked[l.lineId])}
                        onCheckedChange={(v) => setPicked((p) => ({ ...p, [l.lineId]: v ? 1 : 0 }))}
                      />
                      <span>
                        {l.title}
                        {l.holder ? ` · ${l.holder}` : ''} · {eur(l.unitCents)}
                        {l.refundableQuantity <= 0 ? ' · already refunded' : ''}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : moduleCode === 'ORDERING' ? (
              <div className="space-y-2">
                <Label>What is refunded</Label>
                <div className="inline-flex rounded-lg border p-0.5">
                  {(
                    [
                      ['full', 'Everything'],
                      ['items', 'Items'],
                      ['amount', 'Amount €'],
                    ] as [Mode, string][]
                  ).map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setMode(k)}
                      className={`rounded-md px-3 py-1.5 text-sm ${mode === k ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                {mode === 'items' && (
                  <div className="space-y-1.5 rounded-lg border p-3">
                    {context.lines.map((l) => (
                      <div key={l.lineId} className="flex items-center gap-2 text-sm">
                        <Checkbox
                          disabled={l.refundableQuantity <= 0}
                          checked={Boolean(picked[l.lineId])}
                          onCheckedChange={(v) => setPicked((p) => ({ ...p, [l.lineId]: v ? l.refundableQuantity : 0 }))}
                        />
                        {l.refundableQuantity > 1 && picked[l.lineId] ? (
                          <Input
                            type="number"
                            min={1}
                            max={l.refundableQuantity}
                            value={picked[l.lineId]}
                            onChange={(e) =>
                              setPicked((p) => ({ ...p, [l.lineId]: Math.max(1, Math.min(l.refundableQuantity, Math.floor(Number(e.target.value) || 1))) }))
                            }
                            className="h-7 w-16"
                          />
                        ) : null}
                        <span>
                          {l.quantity}× {l.title} · {eur(l.unitCents * l.quantity)}
                          {l.refundedQuantity > 0 ? ` · ${l.refundedQuantity} already refunded` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {mode === 'amount' && (
                  <div className="max-w-[180px] space-y-1">
                    <Label htmlFor="refund-amount">Amount, EUR</Label>
                    <Input id="refund-amount" type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <Label>What is refunded</Label>
                <div className="bg-muted/50 rounded-lg border p-3 text-sm">
                  {moduleCode === 'RESERVATION'
                    ? 'The whole prepayment'
                    : 'The whole payment'}
                </div>
              </div>
            )}

            {/* Reason and cause */}
            <div className="grid gap-4 md:grid-cols-[1fr_220px]">
              <div className="space-y-2">
                <Label>Reason</Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-secondary">
                    {context.reasons.map((r) => (
                      <SelectItem key={r.code} value={r.code}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Cause</Label>
                <div className="pt-1.5 text-sm font-semibold">
                  {reasonInfo?.cause && moduleCode !== 'SUBSCRIPTION' ? CAUSE_LABEL[reasonInfo.cause] : '—'}
                </div>
              </div>
            </div>

            {reasonInfo?.noteRequired && (
              <div className="space-y-2">
                <Label htmlFor="refund-note">Note</Label>
                <Textarea id="refund-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What happened" className="min-h-20" />
              </div>
            )}

            {/* Summary */}
            <div className="rounded-lg border">
              <p className="bg-muted/50 border-b px-3 py-2 text-sm font-semibold">Summary {previewing ? '· updating…' : ''}</p>
              {a ? (
                <dl>
                  <Row label="Refunded">{what}</Row>
                  <Row label="Refund to guest">
                    <b>{eur(a.guestGetsCents)}</b> → {method}
                    {a.voucherReleasedCents > 0 && (
                      <p className="text-muted-foreground text-xs">+ {eur(a.voucherReleasedCents)} back to the voucher</p>
                    )}
                  </Row>
                  {feeLine && <Row label="Fees">{feeLine}</Row>}
                  {a.penaltyCents > 0 && <Row label="Penalty">{eur(a.penaltyCents)}, paid by the organizer</Row>}
                  {!a.closes && <Row label="Still refundable after this">{eur(leftAfter)}</Row>}
                </dl>
              ) : (
                <p className="text-muted-foreground px-3 py-3 text-sm">{previewing ? 'Calculating…' : 'Choose what to refund.'}</p>
              )}
              {preview?.warnings?.includes('partial_refund_is_the_only_monri_refund') && !blockingError && (
                <p className="mx-3 mb-3 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                  {REFUSAL_MESSAGES.partial_refund_is_the_only_monri_refund}
                </p>
              )}
              {blockingError && <p className="mx-3 mb-3 rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{blockingError}</p>}
            </div>
          </div>
        )}

        {context && !context.blocked && asking && a && (
          <div className="space-y-3 py-1">
            <p className="text-xl font-bold">
              Refund {eur(a.guestGetsCents)} to {method}?
            </p>
            <p className="text-muted-foreground text-sm">
              {transaction.transactionId} · {buyer} · {reasonInfo?.label || reason}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              <li>Refunded: {what}</li>
              {feeLine && <li>{feeLine}</li>}
              {a.penaltyCents > 0 && <li>Penalty {eur(a.penaltyCents)}, paid by the organizer</li>}
            </ul>
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
              A refund cannot be undone.
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          {asking ? (
            <>
              <Button variant="outline" disabled={sending} onClick={() => setAsking(false)}>
                Back
              </Button>
              <Button disabled={sending || !canRefund} onClick={handleConfirm}>
                {sending ? 'Refunding…' : `Yes, refund ${eur(a?.guestGetsCents)}`}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={handleClose}>
                Back
              </Button>
              {context && !context.blocked && (
                <Button disabled={!canRefund} onClick={() => setAsking(true)}>
                  {a ? `Refund ${eur(a.guestGetsCents)} via Monri` : 'Refund'}
                </Button>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RefundTransactionModal;
