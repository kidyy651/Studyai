"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { FiCheckCircle, FiXCircle, FiInfo, FiLoader, FiX } from "react-icons/fi";

type ToastType = "success" | "error" | "info" | "loading";

interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (type: ToastType, message: string) => number;
  dismissToast: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let idCounter = 1;

const ICONS: Record<ToastType, React.ReactNode> = {
  success: <FiCheckCircle className="text-green-500 shrink-0" size={20} />,
  error: <FiXCircle className="text-red-500 shrink-0" size={20} />,
  info: <FiInfo className="text-cyan-500 shrink-0" size={20} />,
  loading: <FiLoader className="text-indigo-500 shrink-0 animate-spin" size={20} />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, message: string) => {
      const id = idCounter++;
      setToasts((prev) => [...prev, { id, type, message }]);
      if (type !== "loading") {
        setTimeout(() => dismissToast(id), 4000);
      }
      return id;
    },
    [dismissToast],
  );

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast-in glass flex items-start gap-3 rounded-xl px-4 py-3 shadow-xl border border-white/20 dark:border-white/10"
          >
            {ICONS[t.type]}
            <p className="text-sm flex-1 text-slate-800 dark:text-slate-100">{t.message}</p>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Dismiss"
            >
              <FiX size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
