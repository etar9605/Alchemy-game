import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

const FOCUSABLE = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

type Props = React.ComponentProps<typeof motion.div> & {
  label: string;
  /** Only for dialogs App.tsx does not close on Escape itself. */
  onEscape?: () => void;
};

/** Full-screen backdrop of a dialog: takes focus, keeps Tab inside, and gives focus back when it closes. */
export const DialogBackdrop: React.FC<Props> = ({ label, onEscape, className = '', ...props }) => {
  const ref = useRef<HTMLDivElement>(null);
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    const opener = document.activeElement;
    ref.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      const root = ref.current;
      if (!root) return;
      if (e.code === 'Escape' && onEscapeRef.current) {
        e.stopPropagation();
        onEscapeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const active = document.activeElement;
      const outside = !root.contains(active) || active === root;
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (outside || active === edge) {
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    // On document, so Escape can be stopped before App's window listener sees it.
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className={`outline-none ${className}`}
      {...props}
    />
  );
};
