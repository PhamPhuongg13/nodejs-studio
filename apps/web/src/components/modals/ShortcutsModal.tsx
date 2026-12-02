import { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';

const SHORTCUTS = [
  { keys: '⌘K / Ctrl+K', desc: 'Mở hộp tìm kiếm bài học toàn cục' },
  { keys: '/', desc: 'Focus nhanh vào ô lọc trong Roadmap Sidebar' },
  { keys: 'F', desc: 'Bật / tắt chế độ Focus Mode' },
  { keys: 'Esc', desc: 'Thoát Focus Mode hoặc đóng modal đang mở' },
  { keys: '⌘/Ctrl + Enter', desc: 'Chạy code trong Monaco Editor (Run Code)' },
  { keys: 'Shift + ⌘/Ctrl + Enter', desc: 'Chạy bộ kiểm thử tự động (Run Tests)' },
  { keys: 'Alt + ← / →', desc: 'Chuyển bài học trước / tiếp theo' },
  { keys: '?', desc: 'Hiển thị bảng phím tắt' },
];

export function ShortcutsModal() {
  const open = useStudioStore((s) => s.shortcutsModalOpen);
  const setOpen = useStudioStore((s) => s.setShortcutsModalOpen);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Phím tắt hệ thống"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="w-full max-w-lg rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-popover)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[var(--accent-nav)]" />
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Phím tắt Node.js Studio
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

        <div className="divide-y divide-[var(--border-subtle)] px-5 py-2">
          {SHORTCUTS.map((item) => (
            <div
              key={item.keys}
              className="flex items-center justify-between gap-4 py-2.5 text-[13px]"
            >
              <span className="text-[var(--text-secondary)]">{item.desc}</span>
              <kbd
                className="shrink-0 rounded border px-2 py-0.5 font-mono text-[11.5px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface-muted)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
