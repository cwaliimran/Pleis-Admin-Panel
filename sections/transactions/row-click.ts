import { MouseEvent } from 'react';

const INTERACTIVE = 'button, a, input, label, select, textarea, [role="checkbox"], [role="menuitem"]';

/**
 * Opens a history row's detail when the row itself is clicked, so the user does not have to scroll to the
 * View button. Clicks on the row's own controls, in menus rendered in a portal, or while selecting text are ignored.
 */
export const openOnRowClick =
  (open: () => void) =>
  (event: MouseEvent<HTMLTableRowElement>): void => {
    const target = event.target as HTMLElement;
    if (!event.currentTarget.contains(target)) return;
    if (target.closest(INTERACTIVE)) return;
    if (window.getSelection()?.toString()) return;
    open();
  };
