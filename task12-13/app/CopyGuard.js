'use client';

import { useEffect } from 'react';

export default function CopyGuard() {
  useEffect(() => {
    const isEditable = (el) =>
      el instanceof HTMLElement && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
    const guard = (e, cond) => cond && e.preventDefault();

    const onContext = (e) => guard(e, !isEditable(e.target));
    const onSelect = (e) => guard(e, !isEditable(e.target));
    const onDrag = (e) => e.preventDefault();
    const onCopy = (e) => guard(e, !isEditable(document.activeElement));
    const onCut = (e) => guard(e, !isEditable(document.activeElement));
    const onKey = (e) =>
      guard(
        e,
        (e.ctrlKey || e.metaKey) &&
          ['c', 'a', 'x', 'u', 's'].includes(e.key.toLowerCase()) &&
          !isEditable(document.activeElement)
      );

    document.addEventListener('contextmenu', onContext);
    document.addEventListener('selectstart', onSelect);
    document.addEventListener('dragstart', onDrag);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCut);
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('contextmenu', onContext);
      document.removeEventListener('selectstart', onSelect);
      document.removeEventListener('dragstart', onDrag);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCut);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return null;
}