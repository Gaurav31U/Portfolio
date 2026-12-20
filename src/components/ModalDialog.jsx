import React, { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

let openDialogDepth = 0;
let savedBodyOverflow = '';

function acquireModalLock() {
  if (openDialogDepth === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const appShell = document.getElementById('app-shell');
    if (appShell) appShell.inert = true;
  }
  openDialogDepth += 1;
}

function releaseModalLock() {
  openDialogDepth = Math.max(0, openDialogDepth - 1);
  if (openDialogDepth === 0) {
    document.body.style.overflow = savedBodyOverflow;
    const appShell = document.getElementById('app-shell');
    if (appShell) appShell.inert = false;
  }
}

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.closest('[inert]') || el.getAttribute('aria-hidden') === 'true') return false;
    return el.getClientRects().length > 0;
  });
}

const ModalDialog = ({
  onClose,
  labelledBy,
  ariaLabel,
  className = '',
  initialFocusRef = null,
  restoreFocus = true,
  shouldRestoreFocus = null,
  openerRef = null,
  children,
}) => {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const restoreFocusRef = useRef(restoreFocus);
  const shouldRestoreFocusRef = useRef(shouldRestoreFocus);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    restoreFocusRef.current = restoreFocus;
  }, [restoreFocus]);

  useEffect(() => {
    shouldRestoreFocusRef.current = shouldRestoreFocus;
  }, [shouldRestoreFocus]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const capturedOpener = openerRef?.current ?? document.activeElement;
    acquireModalLock();

    if (!dialog.open && typeof dialog.showModal === 'function') {
      try {
        dialog.showModal();
      } catch {
        // Fallback if top-layer unavailable in a test shim
      }
    }

    const rafFocus = requestAnimationFrame(() => {
      if (initialFocusRef?.current && dialog.contains(initialFocusRef.current)) {
        initialFocusRef.current.focus({ preventScroll: true });
        return;
      }
      const focusables = getFocusableElements(dialog);
      if (focusables.length > 0) {
        focusables[0].focus({ preventScroll: true });
      } else {
        dialog.focus({ preventScroll: true });
      }
    });

    return () => {
      cancelAnimationFrame(rafFocus);
      if (dialog.open && typeof dialog.close === 'function') {
        try {
          dialog.close();
        } catch {
          // ignore
        }
      }
      releaseModalLock();

      const allowRestore =
        typeof shouldRestoreFocusRef.current === 'function'
          ? shouldRestoreFocusRef.current()
          : restoreFocusRef.current;

      if (allowRestore && openDialogDepth === 0) {
        const target = capturedOpener;
        if (target && typeof target.focus === 'function' && target.isConnected) {
          requestAnimationFrame(() => {
            if (target.isConnected) target.focus({ preventScroll: true });
          });
        }
      }
    };
  }, [initialFocusRef, openerRef]);

  const handleKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const dialog = dialogRef.current;
    const focusables = getFocusableElements(dialog);
    if (focusables.length === 0) {
      e.preventDefault();
      dialog?.focus({ preventScroll: true });
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const current = document.activeElement;

    if (e.shiftKey) {
      if (current === first || current === dialog || !dialog?.contains(current)) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      }
    } else if (current === last || !dialog?.contains(current)) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={`shared-modal-dialog ${className}`.trim()}
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-label={!labelledBy ? ariaLabel : undefined}
      tabIndex={-1}
      onCancel={(e) => {
        e.preventDefault();
        onCloseRef.current?.();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onCloseRef.current?.();
        }
      }}
      onKeyDown={handleKeyDown}
    >
      {children}
    </dialog>
  );
};

export default ModalDialog;
