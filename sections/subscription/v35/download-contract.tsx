'use client';

/** Download of the current contract PDF (Subscription spec v3.5 §10). */
import { Button } from '@/components/ui/button';
import { CurrentUrl } from '@/constant/constant';
import { RootState } from '@/store/store';
import { showError } from '@/utils/toast';
import { FileDown } from 'lucide-react';
import { FC, useState } from 'react';
import { useSelector } from 'react-redux';

const DownloadContract: FC<{ companyId?: string; label?: string }> = ({ companyId, label = 'Download contract' }) => {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const [busy, setBusy] = useState(false);
  const download = async () => {
    try {
      setBusy(true);
      const base = (CurrentUrl || '').replace(/\/+$/, '');
      const path = companyId ? `admin/company-subscriptions/${companyId}/contract.pdf` : 'organizer/company-subscription/contract.pdf';
      const res = await fetch(`${base}/${path}`, { headers: { Authorization: `Bearer ${user?.token}` } });
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const name = /filename="([^"]+)"/.exec(res.headers.get('content-disposition') || '')?.[1] || 'pleis-contract.pdf';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showError('Could not download the contract');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={download}>
      <FileDown className="h-4 w-4" />
      {busy ? 'Preparing…' : label}
    </Button>
  );
};

export default DownloadContract;
