import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export interface Toast {
  id: string;
  message: string;
  description?: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

interface ToastContextType {
  toast: {
    success: (message: string, description?: string, duration?: number) => void;
    error: (message: string, description?: string, duration?: number) => void;
    info: (message: string, description?: string, duration?: number) => void;
    warning: (message: string, description?: string, duration?: number) => void;
  };
  toasts: Toast[];
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((
    message: string,
    type: Toast['type'],
    description?: string,
    duration = 4000
  ) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = { id, message, description, type, duration };

    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        dismiss(id);
      }, duration);
    }
  }, [dismiss]);

  const toast = {
    success: (msg: string, desc?: string, dur?: number) => addToast(msg, 'success', desc, dur),
    error: (msg: string, desc?: string, dur?: number) => addToast(msg, 'error', desc, dur),
    info: (msg: string, desc?: string, dur?: number) => addToast(msg, 'info', desc, dur),
    warning: (msg: string, desc?: string, dur?: number) => addToast(msg, 'warning', desc, dur),
  };

  return (
    <ToastContext.Provider value={{ toast, toasts, dismiss }}>
      {children}
      <Toaster ContainerPosition="bottom-right" />
    </ToastContext.Provider>
  );
};

const STACK_SPRING = { type: 'spring', stiffness: 380, damping: 34, mass: 1 } as const;
const MAX_VISIBLE_TOASTS = 3;
const TOAST_PEEK = 10;
const TOAST_GAP = 10;
const TOAST_ESTIMATED_HEIGHT = 68;

const Toaster: React.FC<{ ContainerPosition?: 'top-right' | 'bottom-right' }> = ({
  ContainerPosition = 'bottom-right',
}) => {
  const { toasts, dismiss } = useToast();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  if (toasts.length === 0) return null;

  // Newest toast is k = 0 (front/bottom), older toasts tuck behind it.
  const visible = [...toasts].slice(-MAX_VISIBLE_TOASTS).reverse();
  const isTop = ContainerPosition === 'top-right';
  const stackHeight = open
    ? visible.length * TOAST_ESTIMATED_HEIGHT + Math.max(0, visible.length - 1) * TOAST_GAP
    : TOAST_ESTIMATED_HEIGHT + Math.max(0, visible.length - 1) * TOAST_PEEK;

  const railClass: Record<Toast['type'], string> = {
    success: 'bg-signal-go',
    error: 'bg-signal-stop',
    warning: 'bg-signal-warn',
    info: 'bg-viridian',
  };

  return (
    <div
      ref={rootRef}
      style={{ height: stackHeight }}
      className={`fixed z-[99999] max-w-sm w-[calc(100vw-2rem)] sm:w-full pointer-events-auto transition-[height] duration-200 ${
        isTop ? 'top-6 right-6' : 'bottom-6 right-6'
      }`}
      role="status"
      aria-live="polite"
      onPointerOver={() => setOpen(true)}
      onPointerOut={(e) => {
        const to = e.relatedTarget as Node | null;
        if (!to || !rootRef.current?.contains(to)) setOpen(false);
      }}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <AnimatePresence mode="popLayout">
        {visible.map((t, k) => {
          const offset = open
            ? k * (TOAST_ESTIMATED_HEIGHT + TOAST_GAP)
            : k * TOAST_PEEK;
          const y = isTop ? offset : -offset;
          const scale = open ? 1 : 1 - k * 0.05;
          const front = k === 0;

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: isTop ? -16 : 20, scale: 0.96 }}
              animate={{ opacity: 1, y, scale }}
              exit={{ opacity: 0, x: 48, scale: 0.95, transition: { duration: 0.18 } }}
              transition={STACK_SPRING}
              style={{ zIndex: MAX_VISIBLE_TOASTS - k }}
              aria-hidden={!open && !front ? true : undefined}
              className={`surface-lifted pointer-events-auto absolute left-0 right-0 flex w-full items-start gap-3 overflow-hidden p-3.5 pl-4 ${
                isTop ? 'top-0 origin-top' : 'bottom-0 origin-bottom'
              }`}
            >
              <div className={`absolute left-0 top-0 h-full w-[3px] ${railClass[t.type]}`} />

              <div className="mt-0.5 flex-shrink-0">
                {t.type === 'success' && <CheckCircle2 className="h-[18px] w-[18px] text-signal-go" />}
                {t.type === 'error' && <AlertCircle className="h-[18px] w-[18px] text-signal-stop" />}
                {t.type === 'warning' && <AlertTriangle className="h-[18px] w-[18px] text-signal-warn" />}
                {t.type === 'info' && <Info className="h-[18px] w-[18px] text-viridian" />}
              </div>

              <div className="flex-grow pr-5 min-w-0">
                <h4 className="text-[14px] font-medium leading-snug text-ink truncate">{t.message}</h4>
                {t.description && (
                  <p className="mt-0.5 text-[12.5px] leading-normal text-ink-soft line-clamp-2">{t.description}</p>
                )}
              </div>

              <button
                onClick={() => dismiss(t.id)}
                tabIndex={open || front ? 0 : -1}
                className="absolute right-2 top-2 rounded-[6px] p-1 text-ink-faint transition-colors hover:bg-porcelain-deep hover:text-ink"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
