import { CheckCircle2, Loader2, NotebookPen } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';

interface NotesBookmarkBarProps {
  lessonId: string;
}

export function NotesBookmarkBar({ lessonId }: NotesBookmarkBarProps) {
  const noteBookmark = useStudioStore((s) => s.notesByLesson[lessonId]);
  const saveStatus = useStudioStore(
    (s) => s.noteSaveStatusByLesson[lessonId] ?? 'idle',
  );
  const updateNoteText = useStudioStore((s) => s.updateNoteText);
  const flushNoteSave = useStudioStore((s) => s.flushNoteSave);

  const noteText = noteBookmark?.note ?? '';

  return (
    <section
      aria-label="Ghi chú cá nhân"
      className="mt-7 rounded-lg border p-4 space-y-2.5"
      style={{
        backgroundColor: 'var(--bg-surface-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <NotebookPen className="h-4 w-4 text-[var(--accent-nav)]" />
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            Ghi chú cá nhân (Personal Notes)
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11.5px]">
          {saveStatus === 'saving' && (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-[var(--text-muted)]" />
              <span className="text-[var(--text-muted)]">Đang lưu...</span>
            </>
          )}
          {saveStatus === 'saved' && (
            <>
              <CheckCircle2 className="h-3 w-3 text-[var(--status-success-text)]" />
              <span className="text-[var(--status-success-text)]">
                Saved to SQLite
              </span>
            </>
          )}
          {saveStatus === 'error' && (
            <button
              type="button"
              onClick={() => void flushNoteSave(lessonId)}
              className="text-[var(--status-error-text)] underline cursor-pointer"
            >
              Lỗi lưu — Thử lại
            </button>
          )}
        </span>
      </div>

      <textarea
        value={noteText}
        onChange={(e) => updateNoteText(lessonId, e.target.value)}
        onBlur={() => void flushNoteSave(lessonId)}
        rows={4}
        placeholder="Ghi chú cá nhân cho bài học này (tự động lưu vào SQLite)..."
        className="w-full rounded-md border p-3 text-[13.5px] leading-[1.6] resize-y"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      />
    </section>
  );
}
