import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type Toast = { id: number; message: string; kind: 'success' | 'error' };

const ToastContext = createContext<{
  notify: (message: string, kind?: Toast['kind']) => void;
} | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback(
    (message: string, kind: Toast['kind'] = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, message, kind }]);
      setTimeout(
        () => setToasts((t) => t.filter((x) => x.id !== id)),
        3500,
      );
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[60] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'flex animate-fade-in items-center gap-2 rounded-md border bg-card px-4 py-3 text-sm shadow-soft',
              t.kind === 'success'
                ? 'border-brand/30'
                : 'border-destructive/30',
            )}
          >
            {t.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-brand" />
            ) : (
              <XCircle className="h-4 w-4 text-destructive" />
            )}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>');
  return ctx;
}
