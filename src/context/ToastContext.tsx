import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = crypto.randomUUID();
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3500);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast viewport */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-auto pointer-events-none"
      >
        {toasts.map((toast) => {
          const borderClass =
            toast.type === 'success'
              ? 'border-status-success/30'
              : toast.type === 'error'
              ? 'border-status-error/30'
              : 'border-app-border';

          const icon =
            toast.type === 'success' ? (
              <CheckCircle2 size={16} className="text-status-success flex-shrink-0" />
            ) : toast.type === 'error' ? (
              <AlertCircle size={16} className="text-status-error flex-shrink-0" />
            ) : (
              <Info size={16} className="text-ink-heading flex-shrink-0" />
            );

          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto bg-app-card border ${borderClass} rounded-lg shadow-sm px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm text-ink-heading transition-all duration-150`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {icon}
                <span className="truncate">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-ink-muted hover:text-ink-heading p-0.5 rounded transition-colors duration-150"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};
