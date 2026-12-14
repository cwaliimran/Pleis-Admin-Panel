'use client';

import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { FC } from 'react';
import { formatEuro } from '../../forms/format';

interface SubscriptionHistoryPaginationProps {
  currentPage: number;
  totalPages: number;
  shownCount: number;
  totalRecords: number;
  paidCount: number;
  paidTotal: number;
  onPageChange: (page: number) => void;
}

const MAX_PAGES_TO_SHOW = 4;

const SubscriptionHistoryPagination: FC<SubscriptionHistoryPaginationProps> = ({
  currentPage,
  totalPages,
  shownCount,
  totalRecords,
  paidCount,
  paidTotal,
  onPageChange,
}) => {
  const pageNumbers = Array.from({ length: Math.min(totalPages, MAX_PAGES_TO_SHOW) }, (_, i) => i + 1);

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="text-muted-foreground">
        Page {currentPage} of {totalPages} | Showing {shownCount} of {totalRecords} · {paidCount} paid, {formatEuro(paidTotal)} in total
      </p>

      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={currentPage === 1}
              className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
              onClick={(e) => {
                e.preventDefault();
                if (currentPage > 1) onPageChange(currentPage - 1);
              }}
            />
          </PaginationItem>

          {pageNumbers.map((pageNum) => (
            <PaginationItem key={pageNum}>
              <PaginationLink
                href="#"
                isActive={pageNum === currentPage}
                onClick={(e) => {
                  e.preventDefault();
                  if (pageNum !== currentPage) onPageChange(pageNum);
                }}
              >
                {pageNum}
              </PaginationLink>
            </PaginationItem>
          ))}

          {totalPages > MAX_PAGES_TO_SHOW && (
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
          )}

          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={currentPage === totalPages}
              className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
              onClick={(e) => {
                e.preventDefault();
                if (currentPage < totalPages) onPageChange(currentPage + 1);
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};

export default SubscriptionHistoryPagination;
