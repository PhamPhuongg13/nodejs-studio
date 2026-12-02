import {
  BookOpen,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Moon,
  Map,
  Search,
  Settings,
  Sun,
  Target,
  Terminal,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';

export function TopNavBar() {
  const theme = useStudioStore((s) => s.theme);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const activeView = useStudioStore((s) => s.activeView);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const focusP0P1 = useStudioStore((s) => s.focusP0P1);
  const toggleFocusP0P1 = useStudioStore((s) => s.toggleFocusP0P1);
  const progress = useStudioStore((s) => s.progress);
  const curriculum = useStudioStore((s) => s.curriculum);
  const setSearchModalOpen = useStudioStore((s) => s.setSearchModalOpen);
  const setShortcutsModalOpen = useStudioStore((s) => s.setShortcutsModalOpen);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const mobileDrawerOpen = useStudioStore((s) => s.mobileDrawerOpen);
  const setMobileDrawerOpen = useStudioStore((s) => s.setMobileDrawerOpen);

  const stats = progress?.stats;
  const totalLessons = stats?.totalLessons ?? curriculum?.totalLessons ?? 0;
  const completedLessons = stats
    ? stats.studiedCount + stats.practicedCount + stats.masteredCount
    : 0;
  const overallPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const p0Percent =
    stats && stats.p0Total > 0
      ? Math.round((stats.p0Mastered / stats.p0Total) * 100)
      : 0;

  return (
    <header
      className="h-[52px] w-full min-w-0 shrink-0 flex items-center justify-between gap-2 px-3 sm:px-4 border-b select-none z-30"
      style={{
        backgroundColor: 'var(--bg-topbar)',
        borderColor: 'var(--border-topbar)',
        color: 'var(--text-topbar-primary)',
      }}
    >
      {/* Left Cluster */}
      <div className="min-w-0 flex-1 overflow-hidden flex items-center gap-2 sm:gap-3">
        {activeView === 'workspace' && (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
            aria-label="Mở lộ trình bài học"
            className="lg:hidden inline-flex items-center justify-center h-11 w-11 sm:h-8 sm:w-8 rounded-md border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-topbar-control)',
              borderColor: 'var(--border-topbar)',
              color: 'var(--text-topbar-primary)',
            }}
          >
            <Menu className="h-4 w-4" />
          </button>
        )}

        {/* Brand Mark & Title */}
        <button
          type="button"
          onClick={() => setActiveView('workspace')}
          className="flex items-center gap-2.5 text-left cursor-pointer rounded-md focus-visible:outline-none"
        >
          <div
            className="h-7 w-7 rounded-md flex items-center justify-center border shrink-0"
            style={{
              backgroundColor: '#047857',
              borderColor: '#10b981',
              color: '#ffffff',
            }}
          >
            <Terminal className="h-4 w-4" />
          </div>
          <div className="hidden xs:flex sm:flex flex-col leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-[14px] font-semibold tracking-tight text-[#f8fafc]">
                Node.js Studio
              </span>
              <span className="hidden xl:inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-medium bg-[#1e293b] text-[#94a3b8]">
                v24 LTS
              </span>
            </div>
            <span className="hidden xl:block text-[10.5px] text-[#94a3b8]">
              Learn. Understand. Build. Master.
            </span>
          </div>
        </button>

        {/* View Toggle */}
        <nav
          aria-label="Chuyển chế độ xem"
          className="flex items-center rounded-lg p-0.5 border"
          style={{
            backgroundColor: 'var(--bg-topbar-control)',
            borderColor: '#334155',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveView('workspace')}
            aria-pressed={activeView === 'workspace'}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor:
                activeView === 'workspace' ? '#2563eb' : 'transparent',
              color: activeView === 'workspace' ? '#ffffff' : '#94a3b8',
            }}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Workspace</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('roadmap')}
            aria-pressed={activeView === 'roadmap'}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: activeView === 'roadmap' ? '#2563eb' : 'transparent',
              color: activeView === 'roadmap' ? '#ffffff' : '#94a3b8',
            }}
          >
            <Map className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Roadmap</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            aria-pressed={activeView === 'dashboard'}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor:
                activeView === 'dashboard' ? '#2563eb' : 'transparent',
              color: activeView === 'dashboard' ? '#ffffff' : '#94a3b8',
            }}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
        </nav>

        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          aria-label="Tìm kiếm bài học (⌘K)"
          className="hidden sm:flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-[12.5px] transition-colors cursor-pointer hover:bg-[#334155]"
          style={{
            backgroundColor: 'var(--bg-topbar-control)',
            borderColor: '#334155',
            color: 'var(--text-topbar-muted)',
          }}
        >
          <span className="flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Find a lesson...</span>
          </span>
          <kbd className="hidden sm:inline-flex items-center rounded border border-[#475569] bg-[#0f172a] px-1.5 py-0.5 font-mono text-[10px] text-[#cbd5e1]">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Cluster */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Focus P0/P1 Filter Quick Toggle */}
        <button
          type="button"
          onClick={toggleFocusP0P1}
          aria-pressed={focusP0P1}
          title="Chỉ lọc các bài học P0 & P1 quan trọng"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: focusP0P1
              ? '#1e3a8a'
              : 'var(--bg-topbar-control)',
            borderColor: focusP0P1 ? '#3b82f6' : '#334155',
            color: focusP0P1 ? '#eff6ff' : '#cbd5e1',
          }}
        >
          <Target className="h-3.5 w-3.5" />
          <span className="lg:hidden">P0/P1</span>
          <span className="hidden lg:inline">Focus P0/P1</span>
        </button>

        {/* Progress & P0 Mastery Pill */}
        <div
          className="hidden lg:flex items-center gap-2.5 rounded-md border px-2.5 py-1 text-[12px]"
          style={{
            backgroundColor: 'var(--bg-topbar-control)',
            borderColor: '#334155',
          }}
        >
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums text-[#e2e8f0]">
              {completedLessons}/{totalLessons}
            </span>
            <div className="w-16 h-1.5 rounded-full bg-[#334155] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${overallPercent}%`,
                  backgroundColor: '#10b981',
                }}
              />
            </div>
          </div>
          <span
            className="rounded px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums"
            style={{
              backgroundColor: p0Percent >= 90 ? '#064e3b' : '#1e293b',
              color: p0Percent >= 90 ? '#6ee7b7' : '#93c5fd',
            }}
            title={`P0 Mastery: ${stats?.p0Mastered ?? 0}/${stats?.p0Total ?? 0}`}
          >
            P0: {p0Percent}%
          </span>
        </div>

        {/* Keyboard Shortcuts Help (?) */}
        <button
          type="button"
          onClick={() => setShortcutsModalOpen(true)}
          aria-label="Phím tắt (?)"
          title="Phím tắt (?)"
          className="hidden sm:inline-flex items-center justify-center h-8 w-8 rounded-md border transition-colors cursor-pointer hover:bg-[#334155]"
          style={{
            backgroundColor: 'var(--bg-topbar-control)',
            borderColor: '#334155',
            color: '#cbd5e1',
          }}
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        {/* Light / Dark Theme Switcher */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'light'
              ? 'Chuyển sang Dark Mode'
              : 'Chuyển sang Light Mode'
          }
          title={
            theme === 'light'
              ? 'Chuyển sang Dark Mode'
              : 'Chuyển sang Light Mode'
          }
          className="inline-flex items-center justify-center gap-1.5 h-11 min-w-11 sm:h-8 sm:min-w-0 rounded-md border px-2.5 text-[12px] font-medium transition-colors cursor-pointer hover:bg-[#334155]"
          style={{
            backgroundColor: 'var(--bg-topbar-control)',
            borderColor: '#334155',
            color: '#f8fafc',
          }}
        >
          {theme === 'light' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-[#fbbf24]" />
              <span className="hidden md:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-[#93c5fd]" />
              <span className="hidden md:inline">Dark</span>
            </>
          )}
        </button>

        {/* Settings & Backup Modal */}
        <button
          type="button"
          onClick={() => setSettingsModalOpen(true)}
          aria-label="Cài đặt & Sao lưu dữ liệu"
          title="Cài đặt & Sao lưu dữ liệu"
          className="inline-flex items-center justify-center h-11 w-11 sm:h-8 sm:w-8 rounded-md border transition-colors cursor-pointer hover:bg-[#334155]"
          style={{
            backgroundColor: 'var(--bg-topbar-control)',
            borderColor: '#334155',
            color: '#cbd5e1',
          }}
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
