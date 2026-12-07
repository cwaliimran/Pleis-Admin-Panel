'use client';

import { DollarSign, Users } from 'lucide-react';
import { FC, useState } from 'react';
import AdminSubscriptionList from './admin-subscription-list';
import PriceManagement from './price-management';

/** Subscription Management: Manage Subscriptions + Price Management (Subscription spec v3.5). */
const AdminSubscriptionView: FC = () => {
  const [tab, setTab] = useState<'subs' | 'price'>('subs');
  const tabs = [
    { id: 'subs' as const, label: 'Manage Subscriptions', icon: Users },
    { id: 'price' as const, label: 'Price Management', icon: DollarSign },
  ];
  return (
    <section className="space-y-4">
      <div className="dark:bg-secondary rounded-2xl bg-white px-6 pt-6 shadow-sm">
        <h1 className="text-2xl font-bold">Subscription Management</h1>
        <div className="mt-4 flex gap-4 border-b">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${tab === id ? 'border-blue-600 text-blue-600' : 'text-muted-foreground border-transparent'}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>
      {tab === 'subs' ? <AdminSubscriptionList /> : <PriceManagement />}
    </section>
  );
};

export default AdminSubscriptionView;
