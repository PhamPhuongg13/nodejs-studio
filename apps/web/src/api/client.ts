import type {
  BackupData,
  CodeDraft,
  CodeDraftUpdateInput,
  CurriculumResponse,
  ExecutionRequest,
  ExecutionResult,
  LessonProgress,
  LessonPublic,
  NoteBookmark,
  NoteBookmarkUpdateInput,
  ProgressOverview,
  ProgressUpdateInput,
  QuizSubmissionRequest,
  QuizSubmissionResponse,
  UiPreferences,
  UiPreferencesUpdateInput,
} from '@nodejs-studio/shared';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  nodeVersion: string;
  sqlite: { ok: boolean; journalMode: string };
  curriculum: { modules: number; lessons: number };
  runner: { isolated: boolean; permissionModel: boolean };
  timestamp: string;
}

export interface DraftFetchResponse {
  lessonId: string;
  exerciseId?: string;
  draft: CodeDraft | null;
  drafts?: CodeDraft[];
}

export interface BackupImportResponse {
  ok: boolean;
  importedProgress: number;
  importedDrafts: number;
  importedQuizAttempts: number;
  importedNotes: number;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  const text = await response.text();
  let payload: unknown = null;
  if (text.length > 0) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const errorMessage =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `HTTP ${response.status} error`;
    const details =
      typeof payload === 'object' && payload !== null && 'issues' in payload
        ? (payload as { issues: unknown }).issues
        : payload;
    throw new ApiError(response.status, errorMessage, details);
  }

  return payload as T;
}

export const api = {
  getHealth: () => requestJson<HealthResponse>('/api/health'),

  getCurriculum: () => requestJson<CurriculumResponse>('/api/curriculum'),

  getLesson: (slugOrId: string) =>
    requestJson<LessonPublic>(`/api/lessons/${encodeURIComponent(slugOrId)}`),

  getProgress: () => requestJson<ProgressOverview>('/api/progress'),

  updateProgress: (lessonId: string, input: ProgressUpdateInput) =>
    requestJson<LessonProgress>(
      `/api/progress/${encodeURIComponent(lessonId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(input),
      },
    ),

  getDrafts: (lessonId: string, exerciseId?: string) => {
    const query = exerciseId
      ? `?exerciseId=${encodeURIComponent(exerciseId)}`
      : '';
    return requestJson<DraftFetchResponse>(
      `/api/drafts/${encodeURIComponent(lessonId)}${query}`,
    );
  },

  saveDraft: (lessonId: string, input: CodeDraftUpdateInput) =>
    requestJson<CodeDraft>(`/api/drafts/${encodeURIComponent(lessonId)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  deleteDraft: (lessonId: string, exerciseId?: string) => {
    const query = exerciseId
      ? `?exerciseId=${encodeURIComponent(exerciseId)}`
      : '';
    return requestJson<{ lessonId: string; deleted: number }>(
      `/api/drafts/${encodeURIComponent(lessonId)}${query}`,
      {
        method: 'DELETE',
      },
    );
  },

  executeCode: (input: ExecutionRequest) =>
    requestJson<ExecutionResult>('/api/execute', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  submitQuiz: (lessonId: string, input: QuizSubmissionRequest) =>
    requestJson<QuizSubmissionResponse>(
      `/api/quiz/${encodeURIComponent(lessonId)}/submit`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    ),

  getNoteBookmark: (lessonId: string) =>
    requestJson<NoteBookmark>(`/api/notes/${encodeURIComponent(lessonId)}`),

  saveNoteBookmark: (lessonId: string, input: NoteBookmarkUpdateInput) =>
    requestJson<NoteBookmark>(`/api/notes/${encodeURIComponent(lessonId)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  getPreferences: () => requestJson<UiPreferences>('/api/preferences'),

  updatePreferences: (input: UiPreferencesUpdateInput) =>
    requestJson<UiPreferences>('/api/preferences', {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  exportBackup: () => requestJson<BackupData>('/api/backup/export'),

  importBackup: (data: BackupData) =>
    requestJson<BackupImportResponse>('/api/backup/import', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
