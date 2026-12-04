import { MOCK_COMPANIES } from '../data/mock-data';
import { FilterFieldDef } from './types';

export const FILTER_FIELDS: FilterFieldDef[] = [
  { id: 'date', label: 'Select date', type: 'date-range' },
  { id: 'company', label: 'Select by Company', type: 'pill', superAdminOnly: true, options: MOCK_COMPANIES },
  {
    id: 'type',
    label: 'Select by Type',
    type: 'pill',
    options: [
      { value: 'first_payment', label: 'First payment' },
      { value: 'renewal', label: 'Renewal' },
      { value: 'upgrade', label: 'Upgrade' },
      { value: 'plan_change', label: 'Plan change' },
    ],
  },
  {
    id: 'status',
    label: 'Select by Status',
    type: 'pill',
    options: [
      { value: 'paid', label: 'Paid' },
      { value: 'failed', label: 'Failed' },
    ],
  },
  {
    id: 'card',
    label: 'Select by Card',
    type: 'pill',
    options: [
      { value: 'visa', label: 'Visa' },
      { value: 'mastercard', label: 'Mastercard' },
    ],
  },
  { id: 'amount', label: 'Amount (EUR)', type: 'range' },
  {
    id: 'invoiceIssued',
    label: 'Invoice issued',
    type: 'select',
    options: [
      { value: 'any', label: 'Any' },
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
  },
];
