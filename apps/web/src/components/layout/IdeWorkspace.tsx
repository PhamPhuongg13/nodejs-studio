import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  Group,
  Panel,
  Separator,
  type Layout,
  type LayoutChangedMeta,
  type PanelImperativeHandle,
} from 'react-resizable-panels';
import {
  BookOpen,
  CheckSquare,
  Code2,
  PanelLeftOpen,
  PlaySquare,
} from 'lucide-react';
import {
  clampPanelSizes,
  useStudioStore,
} from '../../store/useStudioStore.ts';
import { RoadmapSidebar } from './RoadmapSidebar.tsx';
import { LearnPane } from '../learn/LearnPane.tsx';
import { RightWorkspace } from '../workspace/RightWorkspace.tsx';
import { VideoTab } from '../workspace/VideoTab.tsx';
import { QuizTab } from '../workspace/QuizTab.tsx';

const CodeTab = lazy(() =>
  import('../workspace/CodeTab.tsx').then((m) => ({ default: m.CodeTab })),
);

function useIsDesktopLg(): boolean {
  const [isLg, setIsLg] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsLg(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isLg;
}

export function IdeWorkspace() {
  const isDesktop = useIsDesktopLg();

  const panelSizes = useStudioStore((s) => s.panelSizes);
  const updatePanelSizes = useStudioStore((s) => s.updatePanelSizes);
  const focusMode = useStudioStore((s) => s.focusMode);
  const focusMaximize = useStudioStore((s) => s.focusMaximize);
  const sidebarCollapsed = useStudioStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useStudioStore((s) => s.setSidebarCollapsed);
  const setFocusMode = useStudioStore((s) => s.setFocusMode);
  const setFocusMaximize = useStudioStore((s) => s.setFocusMaximize);
  const mobileDrawerOpen = useStudioStore((s) => s.mobileDrawerOpen);
  const setMobileDrawerOpen = useStudioStore((s) => s.setMobileDrawerOpen);
  const mobilePane = useStudioStore((s) => s.mobilePane);
  const setMobilePane = useStudioStore((s) => s.setMobilePane);
  const activeLessonId = useStudioStore((s) => s.activeLessonId);
  const lessonCache = useStudioStore((s) => s.lessonCache);
  const lessonStatus = useStudioStore((s) => s.lessonStatus);

  const sidebarPanelRef = useRef<PanelImperativeHandle | null>(null);
  const learnPanelRef = useRef<PanelImperativeHandle | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const drawerRestoreFocusRef = useRef<HTMLElement | null>(null);

  const hideSidebar = focusMode || sidebarCollapsed;
  const hideLearn = focusMode && focusMaximize === 'workspace';

  // Auto-collapse sidebar on narrow laptop/tablet widths (1024px–1279px) once on mount
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.innerWidth >= 1024 &&
      window.innerWidth < 1280
    ) {
      setSidebarCollapsed(true);
    }
  }, [setSidebarCollapsed]);

  // Synchronize sidebar & learn panel imperative collapse/expand without unmounting children
  useEffect(() => {
    if (!isDesktop) return;
    if (hideSidebar) {
      sidebarPanelRef.current?.collapse();
    } else {
      sidebarPanelRef.current?.expand();
    }
  }, [hideSidebar, isDesktop]);

  useEffect(() => {
    if (!isDesktop) return;
    if (hideLearn) {
      learnPanelRef.current?.collapse();
    } else {
      learnPanelRef.current?.expand();
    }
  }, [hideLearn, isDesktop]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    drawerRestoreFocusRef.current = document.activeElement as HTMLElement | null;
    const drawer = mobileDrawerRef.current;
    drawer?.focus();

    function keepFocusInside(event: KeyboardEvent) {
      if (event.key !== 'Tab' || !drawer) return;
      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) {
        event.preventDefault();
        drawer.focus();
        return;
      }
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener('keydown', keepFocusInside);
    return () => {
      window.removeEventListener('keydown', keepFocusInside);
      drawerRestoreFocusRef.current?.focus();
    };
  }, [mobileDrawerOpen]);

  const initialClamped = clampPanelSizes(panelSizes);
  const initialLayout: Layout = hideSidebar
    ? hideLearn
      ? { sidebar: 0, learn: 0, workspace: 100 }
      : { sidebar: 0, learn: 44, workspace: 56 }
    : {
        sidebar: initialClamped.sidebar,
        learn: initialClamped.learn,
        workspace: initialClamped.workspace,
      };

  function handleLayoutChanged(layout: Layout, meta: LayoutChangedMeta) {
    if (!meta.isUserInteraction || hideSidebar || hideLearn) return;
    const s = layout.sidebar ?? panelSizes.sidebar;
    const l = layout.learn ?? panelSizes.learn;
    const w = layout.workspace ?? panelSizes.workspace;
    if (s > 0 && l > 0 && w > 0) {
      updatePanelSizes({ sidebar: s, learn: l, workspace: w });
    }
  }

  function handleShowRoadmap() {
    if (focusMode) {
      setFocusMode(false);
    }
    setFocusMaximize('split');
    setSidebarCollapsed(false);
  }

  if (isDesktop) {
    return (
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <Group
          orientation="horizontal"
          defaultLayout={initialLayout}
          onLayoutChanged={handleLayoutChanged}
          className="h-full w-full"
        >
          <Panel
            id="sidebar"
            panelRef={sidebarPanelRef}
            collapsible
            collapsedSize="0%"
            minSize={220}
            maxSize={360}
            defaultSize={`${initialLayout.sidebar}%`}
          >
            <RoadmapSidebar
              onCollapse={() => setSidebarCollapsed(true)}
            />
          </Panel>

          {!hideSidebar && <Separator className="studio-resize-handle" />}

          <Panel
            id="learn"
            panelRef={learnPanelRef}
            collapsible
            collapsedSize="0%"
            minSize={320}
            defaultSize={`${initialLayout.learn}%`}
          >
            <div className="h-full flex flex-col min-w-0">
              {hideSidebar && !hideLearn && (
                <div
                  className="h-11 shrink-0 flex items-center justify-between border-b px-3.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-subtle)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={handleShowRoadmap}
                    className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[12px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <PanelLeftOpen className="h-3.5 w-3.5" />
                    <span>Show Roadmap</span>
                  </button>
                  {focusMode && (
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-nav)]">
                      Focus Mode Active (Esc để thoát)
                    </span>
                  )}
                </div>
              )}
              <div className="flex-1 min-h-0">
                <LearnPane />
              </div>
            </div>
          </Panel>

          {!hideLearn && <Separator className="studio-resize-handle" />}

          <Panel
            id="workspace"
            minSize={380}
            defaultSize={`${initialLayout.workspace}%`}
          >
            <RightWorkspace
              showRoadmapTrigger={hideLearn}
              onShowRoadmap={handleShowRoadmap}
            />
          </Panel>
        </Group>
      </div>
    );
  }

  // Responsive Tablet & Mobile Layout (< 1024px)
  const lesson = activeLessonId ? lessonCache[activeLessonId] : undefined;
  const mobileTabs: Array<{
    id: 'learn' | 'video' | 'code' | 'quiz';
    label: string;
    icon: typeof BookOpen;
  }> = [
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'video', label: 'Video', icon: PlaySquare },
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'quiz', label: 'Quiz', icon: CheckSquare },
  ];

  return (
    <div className="flex-1 min-h-0 min-w-0 w-full flex flex-col relative overflow-hidden">
      {/* Drawer Backdrop & Slide-over Sidebar */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/55"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
        >
          <div
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Lộ trình bài học"
            tabIndex={-1}
            className="w-[300px] max-w-[85vw] h-full shadow-2xl outline-none"
          >
            <RoadmapSidebar
              isDrawer
              onCollapse={() => setMobileDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* 4-Tab Mobile/Tablet Switcher */}
      <div
        role="tablist"
        aria-label="Chuyển nội dung bài học"
        className="h-11 shrink-0 grid grid-cols-4 border-b select-none"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {mobileTabs.map((tab) => {
          const active = mobilePane === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobilePane(tab.id)}
              className="min-w-0 flex items-center justify-center gap-1.5 text-[12.5px] font-medium cursor-pointer"
              style={{
                color: active ? 'var(--accent-nav)' : 'var(--text-muted)',
                borderBottom: active
                  ? '2px solid var(--accent-nav)'
                  : '2px solid transparent',
                backgroundColor: active ? 'var(--bg-canvas)' : 'transparent',
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Mobile/Tablet Pane */}
      <div className="flex-1 min-h-0 min-w-0 w-full overflow-hidden">
        {mobilePane === 'learn' && <LearnPane />}
        {mobilePane !== 'learn' && (
          <div
            className="h-full min-w-0 w-full"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            {lessonStatus === 'loaded' && lesson ? (
              <>
                {mobilePane === 'video' && <VideoTab lesson={lesson} />}
                {mobilePane === 'code' && (
                  <Suspense
                    fallback={
                      <div className="h-full flex items-center justify-center font-mono text-[12.5px] text-[var(--text-muted)]">
                        Loading Code Editor...
                      </div>
                    }
                  >
                    <CodeTab lesson={lesson} />
                  </Suspense>
                )}
                {mobilePane === 'quiz' && <QuizTab lesson={lesson} />}
              </>
            ) : (
              <div className="h-full flex items-center justify-center p-6 text-center text-[13px] text-[var(--text-muted)]">
                {lessonStatus === 'loading'
                  ? 'Đang tải bài học...'
                  : 'Chuyển sang tab Learn để xem lộ trình Blueprint của bài học này.'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
