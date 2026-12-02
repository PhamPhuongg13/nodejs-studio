import { create } from 'zustand';
import {
  type BackupData,
  type CodeExercise,
  type CurriculumResponse,
  type ExecutionMode,
  type ExecutionResult,
  type LessonPublic,
  type NoteBookmark,
  type PanelSizes,
  type ProgressOverview,
  type QuizAnswerValue,
  type QuizAttempt,
  type QuizSubmissionResponse,
  type UiPreferences,
  type UiPreferencesUpdateInput,
} from '@nodejs-studio/shared';
import { api, ApiError, type HealthResponse } from '../api/client.ts';
import {
  flattenCurriculum,
  getAdjacentLessons,
  type RoadmapFilterImportance,
} from '../lib/curriculumUtils.ts';

const UI_CACHE_KEY = 'nodejs-studio:ui-cache';
const QUIZ_CACHE_KEY = 'nodejs-studio:quiz-cache';

const DEFAULT_PANEL_SIZES: PanelSizes = {
  sidebar: 18,
  learn: 36,
  workspace: 46,
};

export type ActiveView = 'workspace' | 'roadmap' | 'dashboard';
export type RightTab = 'video' | 'code' | 'quiz';
export type FocusMaximize = 'split' | 'learn' | 'workspace';
export type LessonLoadStatus =
  | 'idle'
  | 'loading'
  | 'loaded'
  | 'blueprint'
  | 'error';

export interface ToastMessage {
  id: string;
  kind: 'info' | 'success' | 'error';
  message: string;
  retryAction?: () => void;
}

interface UiLocalCache {
  theme?: 'light' | 'dark';
  activeView?: ActiveView;
  activeRightTab?: RightTab;
  focusMode?: boolean;
  focusP0P1?: boolean;
  panelSizes?: PanelSizes;
  lastOpenedLessonId?: string | null;
  expandedModules?: Record<string, boolean>;
}

interface QuizLocalCache {
  answers: Record<string, Record<string, QuizAnswerValue>>;
  results: Record<string, QuizSubmissionResponse | null>;
}

const draftTimers = new Map<string, ReturnType<typeof setTimeout>>();
const noteTimers = new Map<string, ReturnType<typeof setTimeout>>();

function readUiLocalCache(): UiLocalCache {
  try {
    const raw = localStorage.getItem(UI_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as UiLocalCache;
  } catch {
    return {};
  }
}

function writeUiLocalCache(patch: UiLocalCache): void {
  try {
    const prev = readUiLocalCache();
    localStorage.setItem(UI_CACHE_KEY, JSON.stringify({ ...prev, ...patch }));
  } catch {
    // Ignore storage quota errors
  }
}

function readQuizLocalCache(): QuizLocalCache {
  try {
    const raw = localStorage.getItem(QUIZ_CACHE_KEY);
    if (!raw) return { answers: {}, results: {} };
    const parsed = JSON.parse(raw) as Partial<QuizLocalCache>;
    return {
      answers: parsed.answers ?? {},
      results: parsed.results ?? {},
    };
  } catch {
    return { answers: {}, results: {} };
  }
}

function writeQuizLocalCache(cache: QuizLocalCache): void {
  try {
    localStorage.setItem(QUIZ_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyThemeToDom(theme: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export function clampPanelSizes(sizes: PanelSizes): PanelSizes {
  const sidebar = Math.min(45, Math.max(10, Math.round(sizes.sidebar * 10) / 10));
  const remaining = Math.max(40, 100 - sidebar);
  const rawLearn = Math.max(20, Math.min(75, sizes.learn));
  const rawWorkspace = Math.max(20, Math.min(75, sizes.workspace));
  const sumLW = rawLearn + rawWorkspace || 1;
  let learn = Math.round(((rawLearn / sumLW) * remaining) * 10) / 10;
  let workspace = Math.round((remaining - learn) * 10) / 10;

  if (learn < 20) {
    learn = 20;
    workspace = Math.max(20, Math.round((remaining - learn) * 10) / 10);
  }
  if (workspace < 20) {
    workspace = 20;
    learn = Math.max(20, Math.round((remaining - workspace) * 10) / 10);
  }
  if (learn > 75) {
    learn = 75;
    workspace = Math.max(20, Math.round((remaining - learn) * 10) / 10);
  }
  if (workspace > 75) {
    workspace = 75;
    learn = Math.max(20, Math.round((remaining - workspace) * 10) / 10);
  }

  return { sidebar, learn, workspace };
}

export function makeDraftKey(lessonId: string, exerciseId: string): string {
  return `${lessonId}:${exerciseId}`;
}

function getPreferredLessonId(
  curriculum: CurriculumResponse,
  preferredId: string | null | undefined,
): string | null {
  const entries = flattenCurriculum(curriculum);
  if (entries.length === 0) return null;

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const slugParam = params.get('lesson');
    if (slugParam) {
      const byUrl = entries.find(
        (e) => e.lesson.slug === slugParam || e.lesson.id === slugParam,
      );
      if (byUrl) return byUrl.lesson.id;
    }
  }

  if (preferredId) {
    const found = entries.find(
      (e) => e.lesson.id === preferredId || e.lesson.slug === preferredId,
    );
    if (found) return found.lesson.id;
  }

  const firstAuthored = entries.find((e) => e.lesson.hasContent);
  return (firstAuthored ?? entries[0])?.lesson.id ?? null;
}

function syncUrlLessonSlug(slug: string | null): void {
  if (typeof window === 'undefined' || !slug) return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('lesson') !== slug) {
      url.searchParams.set('lesson', slug);
      window.history.replaceState(null, '', url.toString());
    }
  } catch {
    // Ignore invalid URL environments
  }
}

export interface StudioState {
  // Hydration & Global
  initialized: boolean;
  initializing: boolean;
  initError: string | null;
  health: HealthResponse | null;
  curriculum: CurriculumResponse | null;
  progress: ProgressOverview | null;

  // UI Preferences
  theme: 'light' | 'dark';
  activeView: ActiveView;
  activeRightTab: RightTab;
  focusMode: boolean;
  focusMaximize: FocusMaximize;
  focusP0P1: boolean;
  panelSizes: PanelSizes;
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  mobilePane: 'learn' | 'video' | 'code' | 'quiz';

  // Modals & Toasts
  searchModalOpen: boolean;
  shortcutsModalOpen: boolean;
  settingsModalOpen: boolean;
  toast: ToastMessage | null;

  // Sidebar filters
  sidebarSearch: string;
  importanceFilter: RoadmapFilterImportance;
  expandedModules: Record<string, boolean>;

  // Active Lesson
  activeLessonId: string | null;
  lessonCache: Record<string, LessonPublic>;
  lessonStatus: LessonLoadStatus;
  lessonError: string | null;

  // Notes & Bookmarks & Dashboard backup snapshot
  notesByLesson: Record<string, NoteBookmark>;
  noteSaveStatusByLesson: Record<string, 'idle' | 'saving' | 'saved' | 'error'>;
  allNotesBookmarks: NoteBookmark[];
  allQuizAttempts: QuizAttempt[];
  dashboardSyncing: boolean;

  // Code Editor & Execution
  activeExerciseByLesson: Record<string, string>;
  activeFileByKey: Record<string, string>;
  draftsByKey: Record<string, Record<string, string>>;
  draftSaveStatusByKey: Record<
    string,
    'starter' | 'dirty' | 'saving' | 'saved' | 'error'
  >;
  executionResultByKey: Record<string, ExecutionResult | null>;
  executingByKey: Record<string, boolean>;
  outputOpenByKey: Record<string, boolean>;
  outputTabByKey: Record<string, 'console' | 'tests'>;
  hintsRevealedByKey: Record<string, number>;
  solutionRevealedByKey: Record<string, boolean>;

  // Quiz
  quizAnswersByLesson: Record<string, Record<string, QuizAnswerValue>>;
  quizResultByLesson: Record<string, QuizSubmissionResponse | null>;
  quizSubmittingByLesson: Record<string, boolean>;

  // Actions
  initialize: () => Promise<void>;
  refreshProgress: () => Promise<void>;
  syncDashboardSnapshot: () => Promise<void>;
  selectLesson: (lessonIdOrSlug: string, options?: { switchToWorkspace?: boolean }) => Promise<void>;
  goToAdjacentLesson: (direction: 'prev' | 'next') => Promise<void>;
  markStudiedAndNext: () => Promise<void>;
  toggleVideoWatched: (lessonId: string) => Promise<void>;

  // UI & Preference actions
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setActiveView: (view: ActiveView) => void;
  setActiveRightTab: (tab: RightTab) => void;
  setFocusMode: (enabled: boolean) => void;
  toggleFocusMode: () => void;
  setFocusMaximize: (mode: FocusMaximize) => void;
  setFocusP0P1: (enabled: boolean) => void;
  toggleFocusP0P1: () => void;
  updatePanelSizes: (sizes: PanelSizes) => void;
  resetPreferences: () => Promise<void>;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setMobilePane: (pane: 'learn' | 'video' | 'code' | 'quiz') => void;

  // Modal & Toast actions
  setSearchModalOpen: (open: boolean) => void;
  setShortcutsModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  clearToast: () => void;

  // Sidebar filter actions
  setSidebarSearch: (query: string) => void;
  setImportanceFilter: (filter: RoadmapFilterImportance) => void;
  toggleModuleExpanded: (moduleId: string) => void;
  setAllModulesExpanded: (expanded: boolean) => void;

  // Notes & Bookmarks actions
  updateNoteText: (lessonId: string, note: string) => void;
  flushNoteSave: (lessonId: string) => Promise<void>;
  toggleBookmark: (lessonId: string) => Promise<void>;

  // Code actions
  setActiveExercise: (lessonId: string, exerciseId: string) => void;
  setActiveFile: (lessonId: string, exerciseId: string, fileName: string) => void;
  updateFileContent: (
    lessonId: string,
    exercise: CodeExercise,
    fileName: string,
    content: string,
  ) => void;
  flushDraftSave: (lessonId: string, exerciseId: string) => Promise<void>;
  resetExerciseDraft: (lessonId: string, exercise: CodeExercise) => Promise<void>;
  applyReferenceSolution: (lessonId: string, exercise: CodeExercise) => void;
  runExecution: (
    lesson: LessonPublic,
    exercise: CodeExercise,
    mode: ExecutionMode,
  ) => Promise<void>;
  clearOutput: (lessonId: string, exerciseId: string) => void;
  setOutputOpen: (lessonId: string, exerciseId: string, open: boolean) => void;
  setOutputTab: (
    lessonId: string,
    exerciseId: string,
    tab: 'console' | 'tests',
  ) => void;
  revealNextHint: (lessonId: string, exerciseId: string, totalHints: number) => void;
  hideHints: (lessonId: string, exerciseId: string) => void;
  setSolutionRevealed: (lessonId: string, exerciseId: string, revealed: boolean) => void;

  // Quiz actions
  setQuizAnswer: (
    lessonId: string,
    questionId: string,
    value: QuizAnswerValue,
  ) => void;
  submitQuiz: (lessonId: string) => Promise<void>;
  retryQuiz: (lessonId: string) => void;

  // Backup actions
  importBackupData: (backup: BackupData) => Promise<void>;
}

const initialUiCache = readUiLocalCache();
const initialQuizCache = readQuizLocalCache();
applyThemeToDom(initialUiCache.theme ?? 'light');

function persistPrefs(patch: UiPreferencesUpdateInput): void {
  void api.updatePreferences(patch).catch(() => {
    // Non-fatal background sync
  });
}

export const useStudioStore = create<StudioState>((set, get) => ({
  initialized: false,
  initializing: false,
  initError: null,
  health: null,
  curriculum: null,
  progress: null,

  theme: initialUiCache.theme ?? 'light',
  activeView: initialUiCache.activeView ?? 'workspace',
  activeRightTab: initialUiCache.activeRightTab ?? 'code',
  focusMode: initialUiCache.focusMode ?? false,
  focusMaximize: 'split',
  focusP0P1: initialUiCache.focusP0P1 ?? false,
  panelSizes: initialUiCache.panelSizes ?? DEFAULT_PANEL_SIZES,
  sidebarCollapsed: false,
  mobileDrawerOpen: false,
  mobilePane: 'learn',

  searchModalOpen: false,
  shortcutsModalOpen: false,
  settingsModalOpen: false,
  toast: null,

  sidebarSearch: '',
  importanceFilter: initialUiCache.focusP0P1 ? 'P0_P1' : 'ALL',
  expandedModules: initialUiCache.expandedModules ?? {},

  activeLessonId: initialUiCache.lastOpenedLessonId ?? null,
  lessonCache: {},
  lessonStatus: 'idle',
  lessonError: null,

  notesByLesson: {},
  noteSaveStatusByLesson: {},
  allNotesBookmarks: [],
  allQuizAttempts: [],
  dashboardSyncing: false,

  activeExerciseByLesson: {},
  activeFileByKey: {},
  draftsByKey: {},
  draftSaveStatusByKey: {},
  executionResultByKey: {},
  executingByKey: {},
  outputOpenByKey: {},
  outputTabByKey: {},
  hintsRevealedByKey: {},
  solutionRevealedByKey: {},

  quizAnswersByLesson: initialQuizCache.answers,
  quizResultByLesson: initialQuizCache.results,
  quizSubmittingByLesson: {},

  initialize: async () => {
    if (get().initializing || get().initialized) return;
    set({ initializing: true, initError: null });

    try {
      const [curriculum, progress, prefs, health] = await Promise.all([
        api.getCurriculum(),
        api.getProgress(),
        api.getPreferences(),
        api.getHealth().catch(() => null),
      ]);

      applyThemeToDom(prefs.theme);

      const targetLessonId = getPreferredLessonId(
        curriculum,
        prefs.lastOpenedLessonId ?? progress.lastOpenedLessonId,
      );

      const entries = flattenCurriculum(curriculum);
      const targetEntry = entries.find((e) => e.lesson.id === targetLessonId);

      const prevExpanded = get().expandedModules;
      const expandedModules = { ...prevExpanded };
      if (targetEntry) {
        expandedModules[targetEntry.module.id] = true;
      } else if (curriculum.modules[0]) {
        expandedModules[curriculum.modules[0].id] = true;
      }

      const nextImportanceFilter: RoadmapFilterImportance = prefs.focusP0P1
        ? 'P0_P1'
        : get().importanceFilter === 'P0_P1'
          ? 'ALL'
          : get().importanceFilter;

      writeUiLocalCache({
        theme: prefs.theme,
        focusMode: prefs.focusMode,
        focusP0P1: prefs.focusP0P1,
        panelSizes: prefs.panelSizes,
        activeRightTab: prefs.activeRightTab,
        lastOpenedLessonId: targetLessonId,
        expandedModules,
      });

      set({
        initialized: true,
        initializing: false,
        curriculum,
        progress,
        health,
        theme: prefs.theme,
        focusMode: prefs.focusMode,
        focusP0P1: prefs.focusP0P1,
        importanceFilter: nextImportanceFilter,
        panelSizes: prefs.panelSizes,
        activeRightTab: prefs.activeRightTab,
        expandedModules,
      });

      if (targetLessonId) {
        await get().selectLesson(targetLessonId);
      }

      // Sync bookmarks/quiz history quietly for Dashboard
      void get().syncDashboardSnapshot();
    } catch (err) {
      set({
        initializing: false,
        initError:
          err instanceof Error
            ? err.message
            : 'Không thể kết nối đến Node.js Studio API server.',
      });
    }
  },

  refreshProgress: async () => {
    try {
      const progress = await api.getProgress();
      set({ progress });
    } catch {
      // Ignore transient refresh failures
    }
  },

  syncDashboardSnapshot: async () => {
    set({ dashboardSyncing: true });
    try {
      const backup = await api.exportBackup();
      const notesMap: Record<string, NoteBookmark> = { ...get().notesByLesson };
      for (const item of backup.notesBookmarks) {
        notesMap[item.lessonId] = item;
      }
      set({
        allNotesBookmarks: backup.notesBookmarks,
        allQuizAttempts: backup.quizAttempts,
        notesByLesson: notesMap,
        dashboardSyncing: false,
      });
    } catch {
      set({ dashboardSyncing: false });
    }
  },

  selectLesson: async (lessonIdOrSlug, options) => {
    const curriculum = get().curriculum;
    if (!curriculum) return;

    const entries = flattenCurriculum(curriculum);
    const entry = entries.find(
      (e) =>
        e.lesson.id === lessonIdOrSlug || e.lesson.slug === lessonIdOrSlug,
    );
    if (!entry) return;

    const lessonId = entry.lesson.id;
    const prevExpanded = get().expandedModules;
    const expandedModules = prevExpanded[entry.module.id]
      ? prevExpanded
      : { ...prevExpanded, [entry.module.id]: true };

    syncUrlLessonSlug(entry.lesson.slug);
    writeUiLocalCache({
      lastOpenedLessonId: lessonId,
      expandedModules,
      ...(options?.switchToWorkspace ? { activeView: 'workspace' } : {}),
    });

    set((state) => ({
      activeLessonId: lessonId,
      expandedModules,
      lessonError: null,
      mobileDrawerOpen: false,
      ...(options?.switchToWorkspace ? { activeView: 'workspace' } : {}),
      lessonStatus: state.lessonCache[lessonId]
        ? 'loaded'
        : entry.lesson.hasContent
          ? 'loading'
          : 'blueprint',
    }));

    // Update lastOpenedLessonId & mark 'viewed' if not_started
    const existingProg = get().progress?.lessons[lessonId];
    const shouldMarkViewed =
      !existingProg || existingProg.status === 'not_started';

    void api
      .updateProgress(lessonId, {
        ...(shouldMarkViewed ? { status: 'viewed' } : {}),
        setLastOpened: true,
      })
      .then((updatedProg) => {
        set((state) => {
          if (!state.progress) return state;
          const prevStatus = state.progress.lessons[lessonId]?.status;
          const nextLessons = {
            ...state.progress.lessons,
            [lessonId]: updatedProg,
          };
          const stats = { ...state.progress.stats };
          if (!prevStatus && updatedProg.status === 'viewed') {
            stats.viewedCount += 1;
          }
          return {
            progress: {
              ...state.progress,
              lessons: nextLessons,
              lastOpenedLessonId: lessonId,
              stats,
            },
          };
        });
      })
      .catch(() => {
        // Non-fatal
      });

    // Load personal notes/bookmarks
    void api
      .getNoteBookmark(lessonId)
      .then((nb) => {
        set((state) => ({
          notesByLesson: { ...state.notesByLesson, [lessonId]: nb },
        }));
      })
      .catch(() => {
        // Ignore
      });

    if (!entry.lesson.hasContent) {
      return;
    }

    let lessonDetail = get().lessonCache[lessonId];
    if (!lessonDetail) {
      try {
        lessonDetail = await api.getLesson(entry.lesson.slug);
        set((state) => ({
          lessonCache: { ...state.lessonCache, [lessonId]: lessonDetail! },
        }));
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          if (get().activeLessonId === lessonId) {
            set({ lessonStatus: 'blueprint', lessonError: null });
          }
          return;
        }
        if (get().activeLessonId === lessonId) {
          set({
            lessonStatus: 'error',
            lessonError:
              err instanceof Error ? err.message : 'Lỗi tải nội dung bài học.',
          });
        }
        return;
      }
    }

    // Load saved code drafts for this lesson's exercises
    try {
      const draftRes = await api.getDrafts(lessonId);
      const savedDraftsByEx = new Map<string, Record<string, string>>();
      for (const d of draftRes.drafts ?? []) {
        savedDraftsByEx.set(d.exerciseId, d.files);
      }
      if (draftRes.draft) {
        savedDraftsByEx.set(draftRes.draft.exerciseId, draftRes.draft.files);
      }

      set((state) => {
        const nextDrafts = { ...state.draftsByKey };
        const nextDraftStatuses = { ...state.draftSaveStatusByKey };
        const nextActiveFiles = { ...state.activeFileByKey };
        const nextActiveExercise = { ...state.activeExerciseByLesson };

        if (!nextActiveExercise[lessonId] && lessonDetail!.codeExercises[0]) {
          nextActiveExercise[lessonId] = lessonDetail!.codeExercises[0].id;
        }

        for (const ex of lessonDetail!.codeExercises) {
          const key = makeDraftKey(lessonId, ex.id);
          const savedFiles = savedDraftsByEx.get(ex.id);
          // Preserve any in-memory dirty edits if already active in session
          if (state.draftSaveStatusByKey[key] === 'dirty' && state.draftsByKey[key]) {
            continue;
          }
          if (savedFiles && Object.keys(savedFiles).length > 0) {
            // Merge with starterFiles keys in case starterFiles added new files
            nextDrafts[key] = { ...ex.starterFiles, ...savedFiles };
            nextDraftStatuses[key] = 'saved';
          } else if (!nextDrafts[key]) {
            nextDrafts[key] = { ...ex.starterFiles };
            nextDraftStatuses[key] = 'starter';
          }

          if (!nextActiveFiles[key]) {
            nextActiveFiles[key] = ex.entryFile;
          }
        }

        return {
          draftsByKey: nextDrafts,
          draftSaveStatusByKey: nextDraftStatuses,
          activeFileByKey: nextActiveFiles,
          activeExerciseByLesson: nextActiveExercise,
          ...(state.activeLessonId === lessonId
            ? { lessonStatus: 'loaded' as const }
            : {}),
        };
      });
    } catch {
      // Fallback to starterFiles if draft fetch fails
      set((state) => {
        const nextDrafts = { ...state.draftsByKey };
        const nextActiveFiles = { ...state.activeFileByKey };
        const nextActiveExercise = { ...state.activeExerciseByLesson };
        if (!nextActiveExercise[lessonId] && lessonDetail!.codeExercises[0]) {
          nextActiveExercise[lessonId] = lessonDetail!.codeExercises[0].id;
        }
        for (const ex of lessonDetail!.codeExercises) {
          const key = makeDraftKey(lessonId, ex.id);
          if (!nextDrafts[key]) {
            nextDrafts[key] = { ...ex.starterFiles };
          }
          if (!nextActiveFiles[key]) {
            nextActiveFiles[key] = ex.entryFile;
          }
        }
        return {
          draftsByKey: nextDrafts,
          activeFileByKey: nextActiveFiles,
          activeExerciseByLesson: nextActiveExercise,
          ...(state.activeLessonId === lessonId
            ? { lessonStatus: 'loaded' as const }
            : {}),
        };
      });
    }
  },

  goToAdjacentLesson: async (direction) => {
    const { curriculum, activeLessonId } = get();
    if (!curriculum) return;
    const entries = flattenCurriculum(curriculum);
    const { prev, next } = getAdjacentLessons(entries, activeLessonId);
    const target = direction === 'prev' ? prev : next;
    if (target) {
      await get().selectLesson(target.lesson.id);
    }
  },

  markStudiedAndNext: async () => {
    const { activeLessonId, curriculum } = get();
    if (!activeLessonId) return;
    try {
      await api.updateProgress(activeLessonId, { status: 'studied' });
      await get().refreshProgress();
    } catch (err) {
      get().showToast({
        kind: 'error',
        message:
          err instanceof Error
            ? `Không thể lưu tiến độ: ${err.message}`
            : 'Không thể lưu tiến độ vào SQLite.',
      });
      return;
    }

    if (curriculum) {
      const entries = flattenCurriculum(curriculum);
      const { next } = getAdjacentLessons(entries, activeLessonId);
      if (next) {
        await get().selectLesson(next.lesson.id);
      } else {
        get().showToast({
          kind: 'success',
          message: 'Bạn đã hoàn thành bài học cuối cùng trong lộ trình!',
        });
      }
    }
  },

  toggleVideoWatched: async (lessonId) => {
    const current = get().progress?.lessons[lessonId]?.videoWatched ?? false;
    const nextWatched = !current;
    try {
      const updated = await api.updateProgress(lessonId, {
        videoWatched: nextWatched,
        status: nextWatched ? 'studied' : undefined,
      });
      set((state) => {
        if (!state.progress) return state;
        return {
          progress: {
            ...state.progress,
            lessons: {
              ...state.progress.lessons,
              [lessonId]: updated,
            },
          },
        };
      });
      await get().refreshProgress();
    } catch (err) {
      get().showToast({
        kind: 'error',
        message:
          err instanceof Error
            ? `Không thể cập nhật trạng thái video: ${err.message}`
            : 'Lỗi cập nhật trạng thái video.',
      });
    }
  },

  setTheme: (theme) => {
    applyThemeToDom(theme);
    writeUiLocalCache({ theme });
    set({ theme });
    persistPrefs({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    get().setTheme(next);
  },

  setActiveView: (activeView) => {
    writeUiLocalCache({ activeView });
    set({ activeView });
    if (activeView === 'dashboard') {
      void get().refreshProgress();
      void get().syncDashboardSnapshot();
    }
  },

  setActiveRightTab: (activeRightTab) => {
    writeUiLocalCache({ activeRightTab });
    set({ activeRightTab });
    persistPrefs({ activeRightTab });
  },

  setFocusMode: (focusMode) => {
    writeUiLocalCache({ focusMode });
    set({
      focusMode,
      focusMaximize: focusMode ? get().focusMaximize : 'split',
    });
    persistPrefs({ focusMode });
  },

  toggleFocusMode: () => {
    get().setFocusMode(!get().focusMode);
  },

  setFocusMaximize: (focusMaximize) => set({ focusMaximize }),

  setFocusP0P1: (focusP0P1) => {
    const nextFilter: RoadmapFilterImportance = focusP0P1 ? 'P0_P1' : 'ALL';
    writeUiLocalCache({ focusP0P1 });
    set({
      focusP0P1,
      importanceFilter: nextFilter,
    });
    persistPrefs({ focusP0P1 });
  },

  toggleFocusP0P1: () => {
    get().setFocusP0P1(!get().focusP0P1);
  },

  updatePanelSizes: (sizes) => {
    const clamped = clampPanelSizes(sizes);
    writeUiLocalCache({ panelSizes: clamped });
    set({ panelSizes: clamped });
    persistPrefs({ panelSizes: clamped });
  },

  resetPreferences: async () => {
    const resetValues: UiPreferences = {
      theme: 'light',
      focusMode: false,
      focusP0P1: false,
      panelSizes: DEFAULT_PANEL_SIZES,
      activeRightTab: 'code',
      lastOpenedLessonId: get().activeLessonId,
    };
    applyThemeToDom('light');
    writeUiLocalCache(resetValues);
    set({
      theme: 'light',
      focusMode: false,
      focusMaximize: 'split',
      focusP0P1: false,
      importanceFilter: 'ALL',
      panelSizes: DEFAULT_PANEL_SIZES,
      activeRightTab: 'code',
      sidebarCollapsed: false,
    });
    try {
      await api.updatePreferences(resetValues);
      get().showToast({
        kind: 'success',
        message: 'Đã khôi phục bố cục và giao diện mặc định.',
      });
    } catch {
      get().showToast({
        kind: 'error',
        message: 'Không thể lưu cấu hình mặc định vào SQLite.',
      });
    }
  },

  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setMobileDrawerOpen: (mobileDrawerOpen) => set({ mobileDrawerOpen }),
  setMobilePane: (mobilePane) => {
    set({ mobilePane });
    if (mobilePane === 'video' || mobilePane === 'code' || mobilePane === 'quiz') {
      get().setActiveRightTab(mobilePane);
    }
  },

  setSearchModalOpen: (searchModalOpen) => set({ searchModalOpen }),
  setShortcutsModalOpen: (shortcutsModalOpen) => set({ shortcutsModalOpen }),
  setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }),

  showToast: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set({ toast: { ...toast, id } });
    setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 5000);
  },

  clearToast: () => set({ toast: null }),

  setSidebarSearch: (sidebarSearch) => set({ sidebarSearch }),

  setImportanceFilter: (importanceFilter) => {
    const focusP0P1 = importanceFilter === 'P0_P1';
    writeUiLocalCache({ focusP0P1 });
    set({ importanceFilter, focusP0P1 });
    persistPrefs({ focusP0P1 });
  },

  toggleModuleExpanded: (moduleId) => {
    set((state) => {
      const expandedModules = {
        ...state.expandedModules,
        [moduleId]: !state.expandedModules[moduleId],
      };
      writeUiLocalCache({ expandedModules });
      return { expandedModules };
    });
  },

  setAllModulesExpanded: (expanded) => {
    const curriculum = get().curriculum;
    if (!curriculum) return;
    const expandedModules: Record<string, boolean> = {};
    for (const mod of curriculum.modules) {
      expandedModules[mod.id] = expanded;
    }
    writeUiLocalCache({ expandedModules });
    set({ expandedModules });
  },

  updateNoteText: (lessonId, note) => {
    const prev = get().notesByLesson[lessonId] ?? {
      lessonId,
      note: '',
      bookmarked: false,
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      notesByLesson: {
        ...state.notesByLesson,
        [lessonId]: { ...prev, note },
      },
      noteSaveStatusByLesson: {
        ...state.noteSaveStatusByLesson,
        [lessonId]: 'saving',
      },
    }));

    const existingTimer = noteTimers.get(lessonId);
    if (existingTimer) clearTimeout(existingTimer);

    const timer = setTimeout(() => {
      noteTimers.delete(lessonId);
      void get().flushNoteSave(lessonId);
    }, 500);
    noteTimers.set(lessonId, timer);
  },

  flushNoteSave: async (lessonId) => {
    const existingTimer = noteTimers.get(lessonId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      noteTimers.delete(lessonId);
    }
    const current = get().notesByLesson[lessonId];
    if (!current) return;

    set((state) => ({
      noteSaveStatusByLesson: {
        ...state.noteSaveStatusByLesson,
        [lessonId]: 'saving',
      },
    }));

    try {
      const saved = await api.saveNoteBookmark(lessonId, {
        note: current.note,
      });
      set((state) => ({
        notesByLesson: { ...state.notesByLesson, [lessonId]: saved },
        noteSaveStatusByLesson: {
          ...state.noteSaveStatusByLesson,
          [lessonId]: 'saved',
        },
      }));
    } catch {
      set((state) => ({
        noteSaveStatusByLesson: {
          ...state.noteSaveStatusByLesson,
          [lessonId]: 'error',
        },
      }));
      get().showToast({
        kind: 'error',
        message: 'Không thể lưu ghi chú vào SQLite.',
        retryAction: () => {
          void get().flushNoteSave(lessonId);
        },
      });
    }
  },

  toggleBookmark: async (lessonId) => {
    const prev = get().notesByLesson[lessonId] ?? {
      lessonId,
      note: '',
      bookmarked: false,
      updatedAt: new Date().toISOString(),
    };
    const nextBookmarked = !prev.bookmarked;

    set((state) => ({
      notesByLesson: {
        ...state.notesByLesson,
        [lessonId]: { ...prev, bookmarked: nextBookmarked },
      },
    }));

    try {
      const saved = await api.saveNoteBookmark(lessonId, {
        bookmarked: nextBookmarked,
      });
      set((state) => {
        const filtered = state.allNotesBookmarks.filter(
          (item) => item.lessonId !== lessonId,
        );
        return {
          notesByLesson: { ...state.notesByLesson, [lessonId]: saved },
          allNotesBookmarks: [saved, ...filtered],
        };
      });
    } catch {
      set((state) => ({
        notesByLesson: { ...state.notesByLesson, [lessonId]: prev },
      }));
      get().showToast({
        kind: 'error',
        message: 'Không thể lưu bookmark vào SQLite.',
      });
    }
  },

  setActiveExercise: (lessonId, exerciseId) => {
    set((state) => ({
      activeExerciseByLesson: {
        ...state.activeExerciseByLesson,
        [lessonId]: exerciseId,
      },
    }));
  },

  setActiveFile: (lessonId, exerciseId, fileName) => {
    const key = makeDraftKey(lessonId, exerciseId);
    set((state) => ({
      activeFileByKey: { ...state.activeFileByKey, [key]: fileName },
    }));
  },

  updateFileContent: (lessonId, exercise, fileName, content) => {
    const key = makeDraftKey(lessonId, exercise.id);
    const currentFiles = get().draftsByKey[key] ?? { ...exercise.starterFiles };
    const nextFiles = { ...currentFiles, [fileName]: content };

    set((state) => ({
      draftsByKey: { ...state.draftsByKey, [key]: nextFiles },
      draftSaveStatusByKey: { ...state.draftSaveStatusByKey, [key]: 'dirty' },
    }));

    const existingTimer = draftTimers.get(key);
    if (existingTimer) clearTimeout(existingTimer);

    const timer = setTimeout(() => {
      draftTimers.delete(key);
      void get().flushDraftSave(lessonId, exercise.id);
    }, 450);
    draftTimers.set(key, timer);
  },

  flushDraftSave: async (lessonId, exerciseId) => {
    const key = makeDraftKey(lessonId, exerciseId);
    const existingTimer = draftTimers.get(key);
    if (existingTimer) {
      clearTimeout(existingTimer);
      draftTimers.delete(key);
    }

    const files = get().draftsByKey[key];
    if (!files) return;

    set((state) => ({
      draftSaveStatusByKey: { ...state.draftSaveStatusByKey, [key]: 'saving' },
    }));

    try {
      await api.saveDraft(lessonId, { exerciseId, files });
      set((state) => ({
        draftSaveStatusByKey: { ...state.draftSaveStatusByKey, [key]: 'saved' },
      }));
    } catch {
      set((state) => ({
        draftSaveStatusByKey: { ...state.draftSaveStatusByKey, [key]: 'error' },
      }));
      get().showToast({
        kind: 'error',
        message: 'Không thể lưu bản nháp code vào SQLite.',
        retryAction: () => {
          void get().flushDraftSave(lessonId, exerciseId);
        },
      });
    }
  },

  resetExerciseDraft: async (lessonId, exercise) => {
    const key = makeDraftKey(lessonId, exercise.id);
    const existingTimer = draftTimers.get(key);
    if (existingTimer) {
      clearTimeout(existingTimer);
      draftTimers.delete(key);
    }

    set((state) => ({
      draftsByKey: {
        ...state.draftsByKey,
        [key]: { ...exercise.starterFiles },
      },
      activeFileByKey: {
        ...state.activeFileByKey,
        [key]: exercise.entryFile,
      },
      draftSaveStatusByKey: {
        ...state.draftSaveStatusByKey,
        [key]: 'starter',
      },
      executionResultByKey: {
        ...state.executionResultByKey,
        [key]: null,
      },
    }));

    try {
      await api.deleteDraft(lessonId, exercise.id);
    } catch {
      // Non-fatal if draft wasn't saved yet
    }
  },

  applyReferenceSolution: (lessonId, exercise) => {
    const key = makeDraftKey(lessonId, exercise.id);
    const files = { ...exercise.starterFiles, ...exercise.referenceSolution };
    set((state) => ({
      draftsByKey: { ...state.draftsByKey, [key]: files },
      activeFileByKey: {
        ...state.activeFileByKey,
        [key]: exercise.entryFile,
      },
      draftSaveStatusByKey: { ...state.draftSaveStatusByKey, [key]: 'dirty' },
    }));
    void get().flushDraftSave(lessonId, exercise.id);
  },

  runExecution: async (lesson, exercise, mode) => {
    const key = makeDraftKey(lesson.id, exercise.id);
    if (get().executingByKey[key]) return;

    await get().flushDraftSave(lesson.id, exercise.id);
    const files = get().draftsByKey[key] ?? { ...exercise.starterFiles };

    set((state) => ({
      executingByKey: { ...state.executingByKey, [key]: true },
      outputOpenByKey: { ...state.outputOpenByKey, [key]: true },
      outputTabByKey: {
        ...state.outputTabByKey,
        [key]: mode === 'test' ? 'tests' : 'console',
      },
    }));

    try {
      const result = await api.executeCode({
        lessonId: lesson.id,
        exerciseId: exercise.id,
        mode,
        entryFile: exercise.entryFile,
        files,
        executionProfile: exercise.executionProfile,
        timeLimitMs: exercise.timeLimitMs,
      });

      set((state) => ({
        executingByKey: { ...state.executingByKey, [key]: false },
        executionResultByKey: { ...state.executionResultByKey, [key]: result },
        outputOpenByKey: { ...state.outputOpenByKey, [key]: true },
        outputTabByKey: {
          ...state.outputTabByKey,
          [key]: mode === 'test' ? 'tests' : 'console',
        },
      }));

      if (mode === 'test') {
        await get().refreshProgress();
      }
    } catch (err) {
      set((state) => ({
        executingByKey: { ...state.executingByKey, [key]: false },
      }));
      get().showToast({
        kind: 'error',
        message:
          err instanceof Error
            ? `Lỗi thực thi sandbox: ${err.message}`
            : 'Lỗi thực thi sandbox.',
      });
    }
  },

  clearOutput: (lessonId, exerciseId) => {
    const key = makeDraftKey(lessonId, exerciseId);
    set((state) => ({
      executionResultByKey: { ...state.executionResultByKey, [key]: null },
    }));
  },

  setOutputOpen: (lessonId, exerciseId, open) => {
    const key = makeDraftKey(lessonId, exerciseId);
    set((state) => ({
      outputOpenByKey: { ...state.outputOpenByKey, [key]: open },
    }));
  },

  setOutputTab: (lessonId, exerciseId, tab) => {
    const key = makeDraftKey(lessonId, exerciseId);
    set((state) => ({
      outputTabByKey: { ...state.outputTabByKey, [key]: tab },
    }));
  },

  revealNextHint: (lessonId, exerciseId, totalHints) => {
    const key = makeDraftKey(lessonId, exerciseId);
    const curr = get().hintsRevealedByKey[key] ?? 0;
    const next = curr === 0 ? 1 : Math.min(totalHints, curr + 1);
    set((state) => ({
      hintsRevealedByKey: { ...state.hintsRevealedByKey, [key]: next },
    }));
  },

  hideHints: (lessonId, exerciseId) => {
    const key = makeDraftKey(lessonId, exerciseId);
    set((state) => ({
      hintsRevealedByKey: { ...state.hintsRevealedByKey, [key]: 0 },
    }));
  },

  setSolutionRevealed: (lessonId, exerciseId, revealed) => {
    const key = makeDraftKey(lessonId, exerciseId);
    set((state) => ({
      solutionRevealedByKey: { ...state.solutionRevealedByKey, [key]: revealed },
    }));
  },

  setQuizAnswer: (lessonId, questionId, value) => {
    set((state) => {
      const nextAnswers = {
        ...state.quizAnswersByLesson,
        [lessonId]: {
          ...(state.quizAnswersByLesson[lessonId] ?? {}),
          [questionId]: value,
        },
      };
      writeQuizLocalCache({
        answers: nextAnswers,
        results: state.quizResultByLesson,
      });
      return { quizAnswersByLesson: nextAnswers };
    });
  },

  submitQuiz: async (lessonId) => {
    if (get().quizSubmittingByLesson[lessonId]) return;
    const answers = get().quizAnswersByLesson[lessonId] ?? {};
    set((state) => ({
      quizSubmittingByLesson: {
        ...state.quizSubmittingByLesson,
        [lessonId]: true,
      },
    }));

    try {
      const res = await api.submitQuiz(lessonId, { answers });
      set((state) => {
        const nextResults = {
          ...state.quizResultByLesson,
          [lessonId]: res,
        };
        writeQuizLocalCache({
          answers: state.quizAnswersByLesson,
          results: nextResults,
        });
        return {
          quizSubmittingByLesson: {
            ...state.quizSubmittingByLesson,
            [lessonId]: false,
          },
          quizResultByLesson: nextResults,
        };
      });
      await get().refreshProgress();
    } catch (err) {
      set((state) => ({
        quizSubmittingByLesson: {
          ...state.quizSubmittingByLesson,
          [lessonId]: false,
        },
      }));
      get().showToast({
        kind: 'error',
        message:
          err instanceof Error
            ? `Lỗi nộp quiz: ${err.message}`
            : 'Không thể chấm điểm quiz.',
      });
    }
  },

  retryQuiz: (lessonId) => {
    set((state) => {
      const nextAnswers = { ...state.quizAnswersByLesson, [lessonId]: {} };
      const nextResults = { ...state.quizResultByLesson, [lessonId]: null };
      writeQuizLocalCache({ answers: nextAnswers, results: nextResults });
      return {
        quizAnswersByLesson: nextAnswers,
        quizResultByLesson: nextResults,
      };
    });
  },

  importBackupData: async (backup) => {
    const summary = await api.importBackup(backup);
    const [progress, prefs] = await Promise.all([
      api.getProgress(),
      api.getPreferences(),
    ]);

    applyThemeToDom(prefs.theme);
    const nextLessonId = getPreferredLessonId(
      get().curriculum!,
      prefs.lastOpenedLessonId ?? progress.lastOpenedLessonId,
    );

    const nextNotes: Record<string, NoteBookmark> = {};
    for (const nb of backup.notesBookmarks) {
      nextNotes[nb.lessonId] = nb;
    }

    const nextDrafts: Record<string, Record<string, string>> = {};
    const nextDraftStatuses: Record<string, 'saved'> = {};
    for (const d of backup.codeDrafts) {
      const key = makeDraftKey(d.lessonId, d.exerciseId);
      nextDrafts[key] = d.files;
      nextDraftStatuses[key] = 'saved';
    }

    writeUiLocalCache({
      theme: prefs.theme,
      focusMode: prefs.focusMode,
      focusP0P1: prefs.focusP0P1,
      panelSizes: prefs.panelSizes,
      activeRightTab: prefs.activeRightTab,
      lastOpenedLessonId: nextLessonId,
    });

    set({
      progress,
      theme: prefs.theme,
      focusMode: prefs.focusMode,
      focusP0P1: prefs.focusP0P1,
      importanceFilter: prefs.focusP0P1 ? 'P0_P1' : 'ALL',
      panelSizes: prefs.panelSizes,
      activeRightTab: prefs.activeRightTab,
      notesByLesson: nextNotes,
      allNotesBookmarks: backup.notesBookmarks,
      allQuizAttempts: backup.quizAttempts,
      draftsByKey: nextDrafts,
      draftSaveStatusByKey: nextDraftStatuses,
    });

    if (nextLessonId) {
      await get().selectLesson(nextLessonId);
    }

    get().showToast({
      kind: 'success',
      message: `Khôi phục thành công: ${summary.importedProgress} tiến độ, ${summary.importedDrafts} bản nháp, ${summary.importedQuizAttempts} bài quiz, ${summary.importedNotes} ghi chú.`,
    });
  },
}));
