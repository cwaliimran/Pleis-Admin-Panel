'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CurrentUrl } from '@/constant/constant';
import { useGetTransactionLedgerEntryQuery } from '@/store/Reducer/loyalty-transactions-api';
import { RootState } from '@/store/store';
import { ReactNode, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { openFiscalDocument } from './module-history-shared';
import TransactionDetailModal from './transaction-history-v2/components/modals/transaction-detail-modal';
import { fromLedgerRow } from './transaction-history-v2/forms/fromLedger';
import { Transaction } from './transaction-history-v2/types/types';

interface ModuleTransactionModalProps {
  open: boolean;
  onClose: () => void;
  /** The order, reservation or ticket order behind the row: its ledger purchase is shown. */
  orderId?: string | null;
  isOrganizer: boolean;
  /** The module's own detail, for a record without a transaction (free reservation, unpaid order, ticket without a charge). */
  fallback: ReactNode;
}

/**
 * Row detail of the module pages (Ordering, Reservations, Ticketing): the same
 * transaction dialog as All transactions, loaded from GET /transaction-ledger/:id.
 */
const ModuleTransactionModal = ({ open, onClose, orderId, isOrganizer, fallback }: ModuleTransactionModalProps) => {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const { currentData, isFetching, isError, error, refetch } = useGetTransactionLedgerEntryQuery(
    { isAdmin: !isOrganizer, id: orderId || '' },
    { skip: !open || !orderId }
  );

  const transaction = useMemo(() => (currentData ? fromLedgerRow(currentData as Transaction) : null), [currentData]);

  const apiFetch = useCallback(
    (path: string, init: RequestInit = {}) => {
      const base = (CurrentUrl || '').replace(/\/+$/, '');
      return fetch(`${base}/${path.replace(/^\/+/, '')}`, {
        ...init,
        headers: { ...(init.headers || {}), Authorization: `Bearer ${user?.token}` },
      });
    },
    [user?.token]
  );

  if (!open) return null;

  if (transaction) {
    return (
      <TransactionDetailModal
        open={open}
        onClose={onClose}
        transaction={transaction}
        isOrganizer={isOrganizer}
        showDocuments={false}
        onOpenDocument={(document, mode) => openFiscalDocument(user?.token, isOrganizer, document, mode)}
        apiFetch={apiFetch}
      />
    );
  }

  // 404: the record has no transaction, so the module's own detail is shown.
  const noTransaction = !orderId || (isError && (error as { status?: number })?.status === 404);
  if (noTransaction) return <>{fallback}</>;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent aria-describedby={undefined} className="dark:bg-secondary sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{isFetching || !isError ? 'Loading transaction…' : 'Could not load the transaction'}</DialogTitle>
        </DialogHeader>
        {isError && !isFetching && (
          <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => refetch()}>
            Try again
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ModuleTransactionModal;
