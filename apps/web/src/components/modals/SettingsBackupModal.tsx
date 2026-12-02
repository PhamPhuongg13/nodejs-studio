import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  RotateCcw,
  Settings,
  Upload,
  X,
} from 'lucide-react';
import { BackupSchema, type BackupData } from '@nodejs-studio/shared';
import { api } from '../../api/client.ts';
import { useStudioStore } from '../../store/useStudioStore.ts';

export function SettingsBackupModal() {
  const open = useStudioStore((s) => s.settingsModalOpen);
  const setOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const theme = useStudioStore((s) => s.theme);
  const setTheme = useStudioStore((s) => s.setTheme);
  const health = useStudioStore((s) => s.health);
  const resetPreferences = useStudioStore((s) => s.resetPreferences);
  const importBackupData = useStudioStore((s) => s.importBackupData);
  const showToast = useStudioStore((s) => s.showToast);

  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setPendingBackup(null);
      setPendingFileName('');
      setValidationError(null);
      return;
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, setOpen]);

  if (!open) return null;

  async function handleExport() {
    setExporting(true);
    try {
      const data = await api.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `nodejs-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      showToast({
        kind: 'success',
        message: 'Đã xuất file JSON sao lưu tiến độ thành công.',
      });
    } catch (err) {
      showToast({
        kind: 'error',
        message:
          err instanceof Error
            ? `Lỗi xuất backup: ${err.message}`
            : 'Không thể xuất backup.',
      });
    } finally {
      setExporting(false);
    }
  }

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setValidationError(null);
    setPendingBackup(null);
    setPendingFileName(file.name);

    try {
      const text = await file.text();
      const raw = JSON.parse(text) as unknown;
      const parsed = BackupSchema.safeParse(raw);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        setValidationError(
          `File JSON không đúng schema Backup v1.0: ${firstIssue?.path.join('.') ?? ''} ${firstIssue?.message ?? ''}`,
        );
        return;
      }
      setPendingBackup(parsed.data);
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? `Không thể đọc file JSON: ${err.message}`
          : 'File JSON không hợp lệ.',
      );
    }
  }

  async function handleConfirmImport() {
    if (!pendingBackup) return;
    setImporting(true);
    try {
      await importBackupData(pendingBackup);
      setPendingBackup(null);
      setOpen(false);
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? `Lỗi khi khôi phục dữ liệu: ${err.message}`
          : 'Lỗi khôi phục backup.',
      );
    } finally {
      setImporting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt và Sao lưu tiến độ"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="w-full max-w-xl rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-popover)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[var(--accent-nav)]" />
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Cài đặt & Sao lưu Tiến độ (SQLite)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Đóng"
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto studio-scroll">
          {/* Runtime Health Summary */}
          <div
            className="rounded-lg border p-3.5 text-[12.5px]"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-primary)]">
                Môi trường Local-First
              </span>
              <span
                className="font-mono text-[11px] rounded px-2 py-0.5"
                style={{
                  backgroundColor: 'var(--status-success-bg)',
                  color: 'var(--status-success-text)',
                }}
              >
                {health
                  ? `Node ${health.nodeVersion} · SQLite (${health.sqlite.journalMode.toUpperCase()})`
                  : 'SQLite WAL + Isolated Node Runner'}
              </span>
            </div>
          </div>

          {/* Theme & Layout */}
          <div className="space-y-2.5">
            <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
              Giao diện & Bố cục IDE
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className="rounded-md border px-3 py-1.5 text-[12.5px] font-medium cursor-pointer"
                  style={{
                    backgroundColor:
                      theme === 'light'
                        ? 'var(--accent-nav-subtle)'
                        : 'var(--bg-canvas)',
                    borderColor:
                      theme === 'light'
                        ? 'var(--accent-nav)'
                        : 'var(--border-strong)',
                    color:
                      theme === 'light'
                        ? 'var(--accent-nav)'
                        : 'var(--text-secondary)',
                  }}
                >
                  Light Mode (Crisp Slate)
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className="rounded-md border px-3 py-1.5 text-[12.5px] font-medium cursor-pointer"
                  style={{
                    backgroundColor:
                      theme === 'dark'
                        ? 'var(--accent-nav-subtle)'
                        : 'var(--bg-canvas)',
                    borderColor:
                      theme === 'dark'
                        ? 'var(--accent-nav)'
                        : 'var(--border-strong)',
                    color:
                      theme === 'dark'
                        ? 'var(--accent-nav)'
                        : 'var(--text-secondary)',
                  }}
                >
                  Dark Mode (Obsidian IDE)
                </button>
              </div>
              <button
                type="button"
                onClick={() => void resetPreferences()}
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset bố cục mặc định</span>
              </button>
            </div>
          </div>

          {/* Backup Export & Import */}
          <div
            className="border-t pt-4 space-y-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                Sao lưu & Khôi phục dữ liệu học tập (JSON)
              </h3>
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                Xuất toàn bộ tiến độ, bản nháp code, lịch sử quiz, ghi chú &
                bookmark từ SQLite ra file JSON hoặc khôi phục lại.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport()}
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[12.5px] font-semibold cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--accent-run-bg)',
                  color: 'var(--accent-run-text)',
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>{exporting ? 'Đang xuất...' : 'Export Backup JSON'}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => void handleFileSelected(e)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-[12.5px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Chọn file JSON để Import...</span>
              </button>
            </div>

            {validationError && (
              <div
                className="flex items-start gap-2 rounded-lg border p-3 text-[12.5px]"
                style={{
                  backgroundColor: 'var(--status-error-bg)',
                  borderColor: 'var(--status-error-border)',
                  color: 'var(--status-error-text)',
                }}
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            {pendingBackup && (
              <div
                className="rounded-lg border p-3.5 space-y-2.5 text-[12.5px]"
                style={{
                  backgroundColor: 'var(--status-warning-bg)',
                  borderColor: 'var(--status-warning-border)',
                  color: 'var(--text-primary)',
                }}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-[var(--status-success-text)]" />
                  <span>File hợp lệ: {pendingFileName}</span>
                </div>
                <p className="text-[var(--text-secondary)]">
                  Xác nhận ghi đè dữ liệu hiện tại bằng bản sao lưu ngày{' '}
                  <span className="font-mono">
                    {pendingBackup.exportedAt.slice(0, 19)}
                  </span>
                  :
                </p>
                <ul className="grid grid-cols-2 gap-1.5 font-mono text-[12px]">
                  <li>• {pendingBackup.lessonProgress.length} tiến độ bài học</li>
                  <li>• {pendingBackup.codeDrafts.length} bản nháp code</li>
                  <li>• {pendingBackup.quizAttempts.length} lượt làm quiz</li>
                  <li>• {pendingBackup.notesBookmarks.length} ghi chú & bookmark</li>
                </ul>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={importing}
                    onClick={() => void handleConfirmImport()}
                    className="rounded-md px-3 py-1.5 text-[12px] font-semibold cursor-pointer disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--accent-nav)',
                      color: '#ffffff',
                    }}
                  >
                    {importing ? 'Đang khôi phục...' : 'Xác nhận khôi phục'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingBackup(null)}
                    className="rounded-md border px-3 py-1.5 text-[12px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
