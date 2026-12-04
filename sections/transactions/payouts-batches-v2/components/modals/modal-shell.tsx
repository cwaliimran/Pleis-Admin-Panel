'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FC, ReactNode } from 'react';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  footer: ReactNode;
  maxWidth?: string;
  children: ReactNode;
}

const ModalShell: FC<ModalShellProps> = ({ open, onClose, title, description, footer, maxWidth = 'sm:max-w-[600px]', children }) => (
  <Dialog open={open} onOpenChange={onClose}>
    <DialogContent {...(!description && { 'aria-describedby': undefined })} className={`dark:bg-secondary flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 ${maxWidth}`}>
      <DialogHeader className="shrink-0 border-b px-5 py-4 pr-14 text-left">
        <DialogTitle className="text-lg">{title}</DialogTitle>
        {description && <DialogDescription className="text-sm">{description}</DialogDescription>}
      </DialogHeader>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">{children}</div>

      <DialogFooter className="shrink-0 flex-row justify-end gap-2 border-t px-5 py-4">{footer}</DialogFooter>
    </DialogContent>
  </Dialog>
);

export default ModalShell;
