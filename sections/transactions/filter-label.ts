const SPECIAL: Record<string, string> = {
  apple_pay: 'Apple Pay',
  google_pay: 'Google Pay',
  organizer_pos: 'Organizer POS',
  offapp: 'Off-app',
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
  hr: 'HR',
  en: 'EN',
};

/** Readable text for a filter option whose label is still its stored code (e.g. awaiting_payment -> Awaiting payment). */
export const filterOptionLabel = (option: { value: string; label: string }): string => {
  if (option.label !== option.value || !/^[a-z][a-z0-9_]*$/.test(option.label)) return option.label;
  if (SPECIAL[option.value]) return SPECIAL[option.value];
  const text = option.value.replaceAll('_', ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};
