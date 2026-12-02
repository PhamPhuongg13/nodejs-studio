import { useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useStudioStore } from './store/useStudioStore.ts';
import { isEditableElement } from './lib/shortcuts.ts';
import { TopNavBar } from './components/layout/TopNavBar.tsx';
import { IdeWorkspace } from './components/layout/IdeWorkspace.tsx';
import { DashboardView } from './components/dashboard/DashboardView.tsx';
import { RoadmapView } from './components/roadmap/RoadmapView.tsx';
import { SearchCommandModal } from './components/modals/SearchCommandModal.tsx';
import { ShortcutsModal } from './components/modals/ShortcutsModal.tsx';
import { SettingsBackupModal } from './components/modals/SettingsBackupModal.tsx';
import { ToastBanner } from './components/common/ToastBanner.tsx';

export function App() {
  const initialized = useStudioStore((s) => s.initialized);
  const initializing = useStudioStore((s) => s.initializing);
  const initError = useStudioStore((s) => s.initError);
  const initialize = useStudioStore((s) => s.initialize);
  const activeView = useStudioStore((s) => s.activeView);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // Global keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const state = useStudioStore.getState();

      // ⌘K / Ctrl+K opens global search from anywhere
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        state.setSearchModalOpen(!state.searchModalOpen);
        return;
      }

      // Esc closes modals or exits Focus Mode
      if (e.key === 'Escape') {
        if (state.searchModalOpen) {
          state.setSearchModalOpen(false);
          return;
        }
        if (state.shortcutsModalOpen) {
          state.setShortcutsModalOpen(false);
          return;
        }
        if (state.settingsModalOpen) {
          state.setSettingsModalOpen(false);
          return;
        }
        if (state.mobileDrawerOpen) {
          state.setMobileDrawerOpen(false);
          return;
        }
        if (state.focusMode) {
          state.setFocusMode(false);
        }
        return;
      }

      // Alt + ArrowLeft / ArrowRight navigates lessons
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        void state.goToAdjacentLesson('prev');
        return;
      }
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        void state.goToAdjacentLesson('next');
        return;
      }

      // Do not hijack keys while typing inside inputs, textareas, or Monaco Editor
      if (isEditableElement(e.target)) return;
      if (
        state.searchModalOpen ||
        state.shortcutsModalOpen ||
        state.settingsModalOpen
      ) {
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (state.activeView !== 'workspace') {
          state.setActiveView('workspace');
        }
        if (state.focusMode) {
          state.setFocusMode(false);
        }
        state.setSidebarCollapsed(false);
        setTimeout(() => {
          const el = document.querySelector<HTMLInputElement>(
            'input[data-roadmap-search-input="true"]',
          );
          el?.focus();
        }, 30);
        return;
      }

      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        state.setShortcutsModalOpen(true);
        return;
      }

      if (
        e.key.toLowerCase() === 'f' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey
      ) {
        e.preventDefault();
        if (state.activeView === 'workspace') {
          state.toggleFocusMode();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (initError) {
    return (
      <div
        className="h-dvh flex flex-col items-center justify-center p-6"
        style={{ backgroundColor: 'var(--bg-app)' }}
      >
        <div
          className="max-w-md w-full rounded-xl border p-6 space-y-4 text-center"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--status-error-border)',
          }}
        >
          <AlertCircle className="h-8 w-8 mx-auto text-[var(--status-error-text)]" />
          <div className="space-y-1">
            <h1 className="text-[17px] font-bold text-[var(--text-primary)]">
              Không thể kết nối Node.js Studio Server
            </h1>
            <p className="text-[13px] text-[var(--text-secondary)]">
              {initError}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void initialize()}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-[13px] font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-nav)',
              color: '#ffffff',
            }}
          >
            <RefreshCw className="h-4 w-4" />
            <span>Thử kết nối lại</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-dvh flex flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--bg-app)' }}
    >
      <TopNavBar />

      {!initialized && initializing ? (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-px bg-[var(--border-subtle)]">
          <div
            className="hidden lg:block lg:col-span-2 p-4 space-y-3"
            style={{ backgroundColor: 'var(--bg-sidebar)' }}
          >
            <div className="skeleton-bar h-16 w-full" />
            <div className="skeleton-bar h-9 w-full" />
            <div className="skeleton-bar h-24 w-full" />
            <div className="skeleton-bar h-24 w-full" />
          </div>
          <div
            className="lg:col-span-5 p-7 space-y-4"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <div className="skeleton-bar h-4 w-48" />
            <div className="skeleton-bar h-8 w-4/5" />
            <div className="skeleton-bar h-24 w-full" />
            <div className="skeleton-bar h-40 w-full" />
          </div>
          <div
            className="hidden lg:block lg:col-span-5 p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <div className="skeleton-bar h-10 w-full" />
            <div className="skeleton-bar h-72 w-full" />
          </div>
        </div>
      ) : activeView === 'dashboard' ? (
        <DashboardView />
      ) : activeView === 'roadmap' ? (
        <RoadmapView />
      ) : (
        <IdeWorkspace />
      )}

      <SearchCommandModal />
      <ShortcutsModal />
      <SettingsBackupModal />
      <ToastBanner />
    </div>
  );
}

export default App;
