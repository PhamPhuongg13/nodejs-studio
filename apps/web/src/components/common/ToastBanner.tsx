import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';

export function ToastBanner() {
  const toast = useStudioStore((s) => s.toast);
  const clearToast = useStudioStore((s) => s.clearToast);

  if (!toast) return null;

  const isError = toast.kind === 'error';
  const isSuccess = toast.kind === 'success';

  const style = isError
    ? {
        backgroundColor: 'var(--status-error-bg)',
        borderColor: 'var(--status-error-border)',
        color: 'var(--status-error-text)',
      }
    : isSuccess
      ? {
          backgroundColor: 'var(--status-success-bg)',
          borderColor: 'var(--status-success-border)',
          color: 'var(--status-success-text)',
        }
      : {
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 right-4 z-50 flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-[13px] max-w-md"
      style={{ ...style, boxShadow: 'var(--shadow-popover)' }}
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0" />
      ) : isSuccess ? (
        <CheckCircle2 className="h-4 w-4 shrink-0" />
      ) : (
        <Info className="h-4 w-4 shrink-0" />
      )}
      <span className="flex-1 font-medium">{toast.message}</span>
      {toast.retryAction && (
        <button
          type="button"
          onClick={() => {
            const fn = toast.retryAction;
            clearToast();
            fn?.();
          }}
          className="rounded border px-2 py-0.5 text-[11.5px] font-semibold cursor-pointer"
          style={{
            borderColor: 'currentColor',
          }}
        >
          Retry
        </button>
      )}
      <button
        type="button"
        onClick={clearToast}
        aria-label="Đóng thông báo"
        className="rounded p-0.5 opacity-80 hover:opacity-100 cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
